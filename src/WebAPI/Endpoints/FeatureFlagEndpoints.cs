using Core.Application.FeatureFlags;
using MediatR;

namespace WebAPI.Endpoints;

public static class FeatureFlagEndpoints
{
    public static IEndpointRouteBuilder MapFeatureFlagEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/feature-flags").WithTags("Feature flags");

        group.MapGet("", async (ISender sender, CancellationToken cancellationToken) =>
            Results.Ok(await sender.Send(new GetFeatureFlagsQuery(), cancellationToken)))
            .WithName("GetFeatureFlags");

        group.MapGet("/{key}", async (string key, ISender sender, CancellationToken cancellationToken) =>
            Results.Ok(await sender.Send(new GetFeatureFlagByKeyQuery(key), cancellationToken)))
            .WithName("GetFeatureFlagByKey");

        group.MapPost("", async (
            CreateFeatureFlagRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var featureFlag = await sender.Send(
                new CreateFeatureFlagCommand(request.Key, request.Name, request.Description),
                cancellationToken);

            return Results.CreatedAtRoute("GetFeatureFlagByKey", new { key = featureFlag.Key }, featureFlag);
        })
        .WithName("CreateFeatureFlag");

        group.MapPut("/{key}/enabled", async (
            string key,
            SetFeatureFlagEnabledRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var featureFlag = await sender.Send(
                new SetFeatureFlagEnabledCommand(key, request.IsEnabled),
                cancellationToken);

            return Results.Ok(featureFlag);
        })
        .WithName("SetFeatureFlagEnabled");

        return endpoints;
    }
}

public sealed record CreateFeatureFlagRequest(string Key, string Name, string? Description);

public sealed record SetFeatureFlagEnabledRequest(bool IsEnabled);