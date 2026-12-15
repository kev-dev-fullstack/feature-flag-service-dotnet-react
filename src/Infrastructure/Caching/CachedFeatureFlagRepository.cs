using Core.Application.FeatureFlags;
using Core.Domain;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Caching;

public sealed class CachedFeatureFlagRepository(
    IFeatureFlagRepository innerRepository,
    IMemoryCache cache) : IFeatureFlagRepository
{
    private const string AllFlagsCacheKey = "feature-flags:all";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromSeconds(30);

    public async Task<IReadOnlyList<FeatureFlag>> GetAllAsync(CancellationToken cancellationToken)
    {
        if (cache.TryGetValue<IReadOnlyList<FeatureFlag>>(AllFlagsCacheKey, out var cachedFlags)
            && cachedFlags is not null)
        {
            return cachedFlags.Select(featureFlag => featureFlag.Copy()).ToArray();
        }

        var featureFlags = await innerRepository.GetAllAsync(cancellationToken);
        var snapshot = featureFlags.Select(featureFlag => featureFlag.Copy()).ToArray();
        cache.Set(AllFlagsCacheKey, snapshot, CacheDuration);
        return snapshot.Select(featureFlag => featureFlag.Copy()).ToArray();
    }

    public async Task<FeatureFlag?> GetByKeyAsync(string key, CancellationToken cancellationToken)
    {
        var normalizedKey = key.Trim().ToLowerInvariant();
        var cacheKey = GetCacheKey(normalizedKey);
        if (cache.TryGetValue<FeatureFlag>(cacheKey, out var cachedFlag) && cachedFlag is not null)
        {
            return cachedFlag.Copy();
        }

        var featureFlag = await innerRepository.GetByKeyAsync(normalizedKey, cancellationToken);
        if (featureFlag is null)
        {
            return null;
        }

        cache.Set(cacheKey, featureFlag.Copy(), CacheDuration);
        return featureFlag.Copy();
    }

    public async Task AddAsync(FeatureFlag featureFlag, CancellationToken cancellationToken)
    {
        await innerRepository.AddAsync(featureFlag, cancellationToken);
        Invalidate(featureFlag.Key);
    }

    public async Task UpdateAsync(FeatureFlag featureFlag, CancellationToken cancellationToken)
    {
        await innerRepository.UpdateAsync(featureFlag, cancellationToken);
        Invalidate(featureFlag.Key);
    }

    private void Invalidate(string key)
    {
        cache.Remove(AllFlagsCacheKey);
        cache.Remove(GetCacheKey(key));
    }

    private static string GetCacheKey(string key) => $"feature-flags:key:{key}";
}