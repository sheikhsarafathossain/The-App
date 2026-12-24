using System.Net;

namespace TheApp.Api.Services;

public sealed class VerificationEmailBuilder
{
    public OutgoingEmail Build(string toEmail, string toName, string verificationUrl)
    {
        var encodedName = WebUtility.HtmlEncode(toName);
        var encodedUrl = WebUtility.HtmlEncode(verificationUrl);

        var htmlBody = $"""
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #212529; max-width: 560px; margin: 0 auto; padding: 24px;">
              <h2 style="margin: 0 0 12px; color: #0d6efd;">Confirm your e-mail address</h2>
              <p style="margin: 0 0 16px; line-height: 1.5;">Hello {encodedName},</p>
              <p style="margin: 0 0 20px; line-height: 1.5;">
                Your account has been created. Please verify your e-mail address by clicking the link below:
              </p>
              <p style="margin: 0 0 24px;">
                <a href="{encodedUrl}" style="display: inline-block; padding: 10px 20px; background-color: #0d6efd; color: #ffffff; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Verify E-mail
                </a>
              </p>
              <p style="margin: 0; font-size: 13px; color: #6c757d; line-height: 1.5;">
                If the button does not work, copy and paste this URL into your browser:<br />
                <span>{encodedUrl}</span>
              </p>
            </div>
            """;

        var plainTextBody =
            $"Hello {toName},\n\n" +
            $"Your account has been created. Please verify your e-mail address using the link below:\n{verificationUrl}\n";

        return new OutgoingEmail(
            ToEmail: toEmail,
            ToName: toName,
            Subject: "Verify your e-mail address",
            HtmlBody: htmlBody,
            PlainTextBody: plainTextBody
        );
    }
}
