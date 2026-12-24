using System.Threading.Channels;

namespace TheApp.Api.Services;

public sealed record OutgoingEmail(
    string ToEmail,
    string ToName,
    string Subject,
    string HtmlBody,
    string PlainTextBody
);

public interface IEmailQueue
{
    ValueTask EnqueueAsync(OutgoingEmail email, CancellationToken cancellationToken = default);
    IAsyncEnumerable<OutgoingEmail> ReadAllAsync(CancellationToken cancellationToken);
}

public sealed class EmailQueue : IEmailQueue
{
    private readonly Channel<OutgoingEmail> _channel = Channel.CreateBounded<OutgoingEmail>(
        new BoundedChannelOptions(500)
        {
            FullMode = BoundedChannelFullMode.Wait,
            SingleReader = true
        });

    public ValueTask EnqueueAsync(OutgoingEmail email, CancellationToken cancellationToken = default) =>
        _channel.Writer.WriteAsync(email, cancellationToken);

    public IAsyncEnumerable<OutgoingEmail> ReadAllAsync(CancellationToken cancellationToken) =>
        _channel.Reader.ReadAllAsync(cancellationToken);
}
