using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Infrastructure.BackgroundServices
{
    public class ReminderProcessorService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<ReminderProcessorService> _logger;
        private readonly TimeSpan _pollingInterval = TimeSpan.FromMinutes(1);

        public ReminderProcessorService(
            IServiceProvider serviceProvider,
            ILogger<ReminderProcessorService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("ReminderProcessorService started");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await ProcessPendingRemindersAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing pending reminders");
                }

                await Task.Delay(_pollingInterval, stoppingToken);
            }

            _logger.LogInformation("ReminderProcessorService stopped");
        }

        private async Task ProcessPendingRemindersAsync(CancellationToken ct)
        {
            using var scope = _serviceProvider.CreateScope();
            var reminderRepo = scope.ServiceProvider.GetRequiredService<IReminderRepository>();
            var dispatcher = scope.ServiceProvider.GetRequiredService<INotificationDispatcher>();
            var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();

            var pendingReminders = await reminderRepo.GetPendingRemindersAsync(DateTime.UtcNow, 100);

            foreach (var reminder in pendingReminders)
            {
                try
                {
                    await dispatcher.DispatchReminderAsync(reminder, ct);
                    reminder.MarkAsSent();
                    await reminderRepo.UpdateAsync(reminder);

                    await ScheduleNextOccurrenceAsync(reminder, reminderRepo);
                    await unitOfWork.SaveChangesAsync(ct);

                    _logger.LogInformation("Reminder {Id} sent and marked as sent", reminder.Id);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to process reminder {Id}", reminder.Id);
                }
            }
        }

        private async Task ScheduleNextOccurrenceAsync(ReminderDomain reminder, IReminderRepository reminderRepo)
        {
            try
            {
                var nextReminder = reminder.CreateNextOccurrence(DateTime.UtcNow);
                if (nextReminder == null)
                    return;

                await reminderRepo.AddAsync(nextReminder);
                _logger.LogInformation("Generated next reminder occurrence at {RemindAt} for reminder {Id}", nextReminder.RemindAt, reminder.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to generate next occurrence for reminder {Id}", reminder.Id);
            }
        }
    }
}
