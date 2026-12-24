using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using TheApp.Api.Configuration;

namespace TheApp.Api.Services;

public sealed class EmailSenderService(AppOptions options, ILogger<EmailSenderService> logger)
{
    public async Task SendAsync(OutgoingEmail email, CancellationToken cancellationToken)
    {
        var smtp = options.Smtp;
        if (!smtp.IsConfigured)
        {
            logger.LogWarning(
                "SMTP is not configured. Skipping email '{Subject}' to {Recipient}.",
                email.Subject,
                email.ToEmail);
            return;
        }

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(smtp.FromName, smtp.From!));
        message.To.Add(new MailboxAddress(email.ToName, email.ToEmail));
        message.Subject = email.Subject;

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = email.HtmlBody,
            TextBody = email.PlainTextBody
        };
        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient
        {
            Timeout = 15000
        };

        var socketOption = smtp.UseSsl
            ? SecureSocketOptions.SslOnConnect
            : SecureSocketOptions.StartTlsWhenAvailable;

        await client.ConnectAsync(smtp.Host!, smtp.Port, socketOption, cancellationToken);

        if (!string.IsNullOrWhiteSpace(smtp.User) && !string.IsNullOrWhiteSpace(smtp.Password))
        {
            await client.AuthenticateAsync(smtp.User, smtp.Password, cancellationToken);
        }

        await client.SendAsync(message, cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);
    }
}
