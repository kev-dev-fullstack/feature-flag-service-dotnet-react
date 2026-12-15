using Core.Application.FeatureFlags;
using MediatR;
using Microsoft.AspNetCore.SignalR;
using WebAPI.Hubs;

namespace WebAPI.Notifications;

public sealed class FeatureFlagSignalRHandler(
    IHubContext<FeatureFlagHub> hubContext,
    ILogger<FeatureFlagSignalRHandler> logger)
    : INotificationHandler<FeatureFlagChangedNotification>
{
    public async Task Handle(
        FeatureFlagChangedNotification notification,
        CancellationToken cancellationToken)
    {
        try
        {
            await hubContext.Clients.All.SendAsync(
                "FeatureFlagChanged",
                notification.FeatureFlag,
                cancellationToken);
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Could not publish feature flag update to SignalR clients.");
        }
    }
}