using System.Reflection;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using PetOmiPlatform.Application.Behaviors;
using PetOmiPlatform.Application.Features.Admin.Services;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Application.Features.Auth.Services;
using PetOmiPlatform.Application.Features.Chat.Services;
using PetOmiPlatform.Application.Features.ChatSubscription.Services;
using PetOmiPlatform.Application.Features.Invoice.Services;
using PetOmiPlatform.Application.Features.Pet.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Application.Services;

namespace PetOmiPlatform.Application
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplication(this IServiceCollection services)
        {
            var assembly = Assembly.GetExecutingAssembly();

            // MediatR - discover handlers from Application assembly
            services.AddMediatR(cfg =>
                cfg.RegisterServicesFromAssembly(assembly));

            // FluentValidation
            services.AddValidatorsFromAssembly(assembly);

            // Pipeline Behaviors (thứ tự QUAN TRỌNG)
            // Thứ tự đúng — ngoài vào trong
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));           // 1. Log request
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));        // 2. Validate trước
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(TransactionBehavior<,>));       // 3. Transaction sau
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(AuditLogBehavior<,>));         // 4. Audit log
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(PerformanceBehavior<,>));       // 5. Đo performance

            services.AddScoped<IPetAccessService, PetAccessService>();
            services.AddScoped<IChatSubscriptionAccessService, ChatSubscriptionAccessService>();
            services.AddScoped<IPromotionSettingsService, PromotionSettingsService>();
            services.AddScoped<IReminderAutoCreator, ReminderAutoCreator>();
            services.AddScoped<INotificationDispatcher, NotificationDispatcher>();

            // Logic shared by several handlers of a feature
            services.AddScoped<LoginSessionIssuer>();
            services.AddScoped<PublicPetCodeIssuer>();
            services.AddScoped<AppointmentScheduling>();
            services.AddScoped<GuestPatientRegistrar>();
            services.AddScoped<InvoiceSettlement>();
            services.AddScoped<InvoiceSourceLoader>();
            services.AddScoped<PremiumActivator>();
            services.AddScoped<AdminUserSummaries>();
            services.AddScoped<AiResponseDelivery>();

            return services;
        }
    }
}
