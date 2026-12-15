using Core.Application.FeatureFlags;
using Infrastructure;
using Infrastructure.Persistence;
using MediatR;
using WebAPI.Endpoints;
using WebAPI.Errors;
using WebAPI.Hubs;
using WebAPI.Notifications;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.AddJsonConsole();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddSignalR();
builder.Services.AddOpenApi();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddMediatR(configuration =>
{
    configuration.RegisterServicesFromAssembly(typeof(GetFeatureFlagsQuery).Assembly);
    configuration.RegisterServicesFromAssembly(typeof(FeatureFlagSignalRHandler).Assembly);
});

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapFeatureFlagEndpoints();
app.MapHub<FeatureFlagHub>("/hubs/feature-flags");
app.MapGet("/health", async (FeatureFlagDbContext dbContext, CancellationToken cancellationToken) =>
    await dbContext.Database.CanConnectAsync(cancellationToken)
        ? Results.Ok(new { status = "healthy" })
        : Results.StatusCode(StatusCodes.Status503ServiceUnavailable))
    .WithName("Health");

app.Run();

public partial class Program
{
}