namespace TheApp.Api.Services;

public sealed class EmailBackgroundWorker(
    IEmailQueue emailQueue,
    EmailSenderService emailSender,
    ILogger<EmailBackgroundWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var email in emailQueue.ReadAllAsync(stoppingToken))
        {
            try
            {
                await emailSender.SendAsync(email, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(
                    ex,
                    "Failed to send email '{Subject}' to {Recipient}.",
                    email.Subject,
                    email.ToEmail);
            }
        }
    }
}
