using System.Runtime.CompilerServices;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace PetOmiPlatform.UnitTests.Architecture;

/// <summary>A C# file of one of the four projects, read from disk.</summary>
public sealed class SourceFile
{
    private static readonly string[] Projects =
        ["PetOmiPlatform.API", "PetOmiPlatform.Application", "PetOmiPlatform.Domain", "PetOmiPlatform.Infrastructure"];

    private static readonly Lazy<IReadOnlyList<SourceFile>> Files = new(Load);

    private SourceFile(string root, string path)
    {
        Path = System.IO.Path.GetRelativePath(root, path).Replace('\\', '/');
        Root = CSharpSyntaxTree.ParseText(File.ReadAllText(path)).GetCompilationUnitRoot();
    }

    public static IReadOnlyList<SourceFile> All => Files.Value;

    /// <summary>Relative to the solution, with forward slashes.</summary>
    public string Path { get; }

    public CompilationUnitSyntax Root { get; }

    public string Name => System.IO.Path.GetFileNameWithoutExtension(Path);

    public string Folder => Path[..Path.LastIndexOf('/')];

    public string? Namespace => Root.Members.OfType<BaseNamespaceDeclarationSyntax>().FirstOrDefault()?.Name.ToString();

    /// <summary>The types and delegates that are not inside another type.</summary>
    public IReadOnlyList<MemberDeclarationSyntax> Types => Root.Members
        .SelectMany(member => member is BaseNamespaceDeclarationSyntax scope ? scope.Members : [member])
        .Where(member => member is BaseTypeDeclarationSyntax or DelegateDeclarationSyntax)
        .ToList();

    private static List<SourceFile> Load()
    {
        var root = SolutionDirectory();
        return Projects
            .SelectMany(project => Directory.EnumerateFiles(System.IO.Path.Combine(root, project), "*.cs", SearchOption.AllDirectories))
            .Select(path => (Path: path, Folders: System.IO.Path.GetRelativePath(root, path).Split('/', '\\')))
            .Where(file => !file.Folders.Contains("obj") && !file.Folders.Contains("bin"))
            .Select(file => new SourceFile(root, file.Path))
            .ToList();
    }

    private static string SolutionDirectory([CallerFilePath] string thisFile = "") =>
        System.IO.Path.GetFullPath(System.IO.Path.Combine(System.IO.Path.GetDirectoryName(thisFile)!, "..", "..", ".."));
}
