using Core.Application.FeatureFlags;
using Infrastructure.Caching;
using Infrastructure.Configuration;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddOptions<DatabaseOptions>()
            .Bind(configuration.GetSection(DatabaseOptions.SectionName))
            .Validate(options => !string.IsNullOrWhiteSpace(options.Name),
                "Database:Name must be configured.")
            .ValidateOnStart();

        services.AddDbContext<FeatureFlagDbContext>((serviceProvider, options) =>
            options.UseInMemoryDatabase(serviceProvider
                .GetRequiredService<IOptions<DatabaseOptions>>()
                .Value.Name));
        services.AddMemoryCache();
        services.AddScoped<EfFeatureFlagRepository>();
        services.AddScoped<IFeatureFlagRepository>(serviceProvider =>
            new CachedFeatureFlagRepository(
                serviceProvider.GetRequiredService<EfFeatureFlagRepository>(),
                serviceProvider.GetRequiredService<Microsoft.Extensions.Caching.Memory.IMemoryCache>()));

        return services;
    }
}