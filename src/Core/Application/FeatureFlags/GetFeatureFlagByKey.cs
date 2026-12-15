using MediatR;

namespace Core.Application.FeatureFlags;

public sealed record GetFeatureFlagByKeyQuery(string Key) : IRequest<FeatureFlagDto>;

public sealed class GetFeatureFlagByKeyHandler(IFeatureFlagRepository repository)
    : IRequestHandler<GetFeatureFlagByKeyQuery, FeatureFlagDto>
{
    public async Task<FeatureFlagDto> Handle(
        GetFeatureFlagByKeyQuery request,
        CancellationToken cancellationToken)
    {
        var featureFlag = await repository.GetByKeyAsync(request.Key, cancellationToken)
            ?? throw new FeatureFlagNotFoundException(request.Key);

        return featureFlag.ToDto();
    }
}