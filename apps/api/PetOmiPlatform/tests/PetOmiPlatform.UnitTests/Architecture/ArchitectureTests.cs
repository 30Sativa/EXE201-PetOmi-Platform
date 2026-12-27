using System.Reflection;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using PetOmiPlatform.Application.Features.Invoice.Command;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.UnitTests.Architecture;

/// <summary>
/// The rules of CLAUDE.md that a machine can check. When a rule is in the way of a good design, change
/// the rule here and in CLAUDE.md in the same pull request; do not work around it.
/// </summary>
public sealed class ArchitectureTests
{
    private static readonly Assembly Domain = typeof(PetDomain).Assembly;
    private static readonly Assembly Application = typeof(PetOmiPlatform.Application.DependencyInjection).Assembly;
    private static readonly Assembly Infrastructure = typeof(PetOmniDbContext).Assembly;
    private static readonly Assembly Api = typeof(Program).Assembly;

    private static readonly string[] FeatureFolders =
        ["Authorization", "Command", "DTOs", "Handler", "Interfaces", "Mappers", "Query", "ReadModels", "Services", "Validation"];

    /// <summary>Requests that nothing sends, each waiting for a decision.</summary>
    private static readonly Type[] UnsentRequests =
    [
        // Clinic invoices paid by bank transfer: the SePay webhook has only served Premium payments since b5504af.
        typeof(HandleSePayWebhookCommand)
    ];

    [Fact]
    public void Domain_depends_on_nothing() =>
        AssertNone(References(Domain).Where(name => !name.StartsWith("System.") && name != "netstandard"));

    [Fact]
    public void Application_knows_neither_the_database_nor_the_web() =>
        AssertNone(References(Application).Where(name =>
            name.StartsWith("Microsoft.EntityFrameworkCore")
            || name.StartsWith("Microsoft.AspNetCore")
            || name == Infrastructure.GetName().Name
            || name == Api.GetName().Name));

    [Fact]
    public void Infrastructure_does_not_know_the_api() =>
        AssertNone(References(Infrastructure).Where(name => name == Api.GetName().Name));

    [Fact]
    public void Controllers_leave_data_access_to_handlers() =>
        AssertNone(
            from controller in Api.GetTypes()
            where controller.IsAssignableTo(typeof(ControllerBase))
            from dependency in Dependencies(controller)
            where dependency.Assembly == Domain || dependency.Assembly == Infrastructure
            select $"{controller.Name} uses {dependency.Name}");

    /// <summary>Every request opens a transaction, and a DbContext can have only one. Share a service instead.</summary>
    [Fact]
    public void Handlers_do_not_send_requests() =>
        AssertNone(
            from handler in Application.GetTypes()
            where Implements(handler, typeof(IRequestHandler<,>)) || Implements(handler, typeof(IRequestHandler<>))
            from dependency in Dependencies(handler)
            where dependency.IsAssignableTo(typeof(ISender))
            select handler.Name);

    [Fact]
    public void Every_request_has_a_handler()
    {
        var handled = Application.GetTypes()
            .Where(type => !type.IsAbstract)
            .SelectMany(type => type.GetInterfaces())
            .Where(type => type.IsGenericType
                && (type.GetGenericTypeDefinition() == typeof(IRequestHandler<,>) || type.GetGenericTypeDefinition() == typeof(IRequestHandler<>)))
            .Select(type => type.GetGenericArguments()[0])
            .ToHashSet();

        AssertNone(Requests().Where(request => !handled.Contains(request)).Select(request => request.Name));
    }

    /// <summary>A request that nothing sends is dead code, or a feature that was disconnected by accident.</summary>
    [Fact]
    public void Every_request_is_sent_somewhere()
    {
        var created = SourceFile.All
            .SelectMany(file => file.Root.DescendantNodes().OfType<ObjectCreationExpressionSyntax>())
            .Select(creation => creation.Type.ToString())
            .ToHashSet();
        var unsent = Requests().Where(request => !created.Contains(request.Name)).ToList();

        Assert.Equal(UnsentRequests.Select(request => request.Name).Order(), unsent.Select(request => request.Name).Order());
    }

    /// <summary>
    /// People look for a type by its file name. A record without a body may stay beside the type that
    /// returns or takes it, because a file of its own would only separate the two.
    /// </summary>
    [Fact]
    public void A_file_holds_the_type_it_is_named_after() =>
        AssertNone(SourceFile.All
            .Where(file => file.Types.Count > 0 && (NameOf(file.Types[0]) != file.Name || !file.Types.Skip(1).All(IsPlainRecord)))
            .Select(file => $"{file.Path}: {string.Join(", ", file.Types.Select(NameOf))}"));

    [Fact]
    public void The_namespace_follows_the_folder() =>
        AssertNone(SourceFile.All
            .Where(file => file.Namespace != null && file.Namespace != file.Folder.Replace('/', '.'))
            .Select(file => $"{file.Path}: {file.Namespace}"));

    [Fact]
    public void Features_share_one_folder_layout() =>
        AssertNone(SourceFile.All
            .Select(file => (file.Path, Parts: file.Path.Split('/')))
            .Where(file => file.Parts is ["PetOmiPlatform.Application", "Features", ..]
                && (file.Parts.Length < 5 || !FeatureFolders.Contains(file.Parts[3])))
            .Select(file => file.Path));

    private static string NameOf(MemberDeclarationSyntax type) =>
        type is DelegateDeclarationSyntax callback ? callback.Identifier.Text : ((BaseTypeDeclarationSyntax)type).Identifier.Text;

    private static bool IsPlainRecord(MemberDeclarationSyntax type) =>
        type is RecordDeclarationSyntax { ParameterList: not null, OpenBraceToken.RawKind: 0 };

    private static IEnumerable<string> References(Assembly assembly) =>
        assembly.GetReferencedAssemblies().Select(reference => reference.Name!);

    private static IEnumerable<Type> Requests() =>
        Application.GetTypes().Where(type => type is { IsAbstract: false, IsInterface: false } && type.IsAssignableTo(typeof(IBaseRequest)));

    private static bool Implements(Type type, Type openInterface) =>
        type.GetInterfaces().Any(implemented => implemented.IsGenericType && implemented.GetGenericTypeDefinition() == openInterface);

    private static IEnumerable<Type> Dependencies(Type type) =>
        type.GetConstructors().SelectMany(constructor => constructor.GetParameters()).Select(parameter => parameter.ParameterType);

    private static void AssertNone(IEnumerable<string> violations)
    {
        var found = violations.Order().ToList();
        Assert.True(found.Count == 0, string.Join(Environment.NewLine, found));
    }
}
