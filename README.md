# VoltConfig - Real-Time Feature Flagging Engine

VoltConfig is a real-time feature flag management platform. Its .NET 9 API exposes flag operations, while a React and TypeScript dashboard provides a live view of flag state and rollout controls.

## Architecture

VoltConfig uses Clean Architecture to keep business rules independent from delivery and persistence concerns:

- **Core** contains the feature flag domain model, application use cases, DTOs, and repository contracts.
- **Infrastructure** implements persistence and caching behind the Core abstractions. The current local configuration uses EF Core InMemory so the API can run without a database server.
- **WebAPI** provides thin HTTP endpoints, centralized Problem Details error responses, and the SignalR hub.
- **Frontend** is a Vite-powered React and TypeScript dashboard styled with Tailwind CSS.

The backend targets **.NET 9**. This provides a current, strongly typed platform with mature dependency injection, asynchronous I/O, and a well-supported web stack. Keeping domain and application logic separate makes infrastructure choices easier to replace and keeps endpoint code focused on HTTP concerns.

The application follows **CQRS with MediatR**: queries read feature flag state, while commands create flags or change their enabled state. Separating these paths keeps use cases explicit and gives the API a small, consistent dispatch layer.

**SignalR** publishes `FeatureFlagChanged` events when flags are created or updated. Connected dashboards can apply those changes immediately without polling, while automatic reconnect handling keeps the client resilient to brief connection interruptions.


## Key Architectural Decisions

• Clean Architecture: Isolates domain rules and feature flag evaluation logic in Core with zero external framework dependencies, making persistence or caching providers easy to swap in Infrastructure.
• CQRS with MediatR: Separates read queries from state-mutating commands (CreateFeatureFlag, UpdateFeatureFlagEnabled), keeping API endpoints thin and making business workflows straightforward to unit test.
• Real-Time Sync via SignalR: Pushes FeatureFlagChanged events over WebSockets immediately upon updates, eliminating polling overhead and ensuring connected dashboards stay synchronized.

## Run Locally

### Prerequisites

- .NET 9 SDK
- Node.js 20.19+ or 22.12+, with npm

The API uses EF Core InMemory by default, so PostgreSQL, Docker, and a separate database service are not required. Data is held in process memory and is cleared when the API restarts.

### Start the API

From the repository root, run:

```sh
dotnet run --project src/WebAPI/WebAPI.csproj --launch-profile http
```

The API listens at `http://localhost:8080`. The launch profile selects the Development environment and configures the local HTTP port.

### Start the dashboard

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/hubs` requests to the API at `http://localhost:8080`. To use another API address, set `VITE_PROXY_TARGET`. The environment label displayed in the dashboard can be set with `VITE_FEATURE_FLAG_ENVIRONMENT`.

### Quality Checks

Run the backend tests from the repository root:

```sh
dotnet test FeatureFlagService.sln
```

Run the frontend checks from `frontend/`:

```sh
npm run lint
npm run build
```

## API Reference

- `GET /api/feature-flags` lists all flags.
- `GET /api/feature-flags/{key}` returns a flag by key.
- `POST /api/feature-flags` creates a flag. Example body: `{ "key": "new-checkout", "name": "New checkout", "description": null }`.
- `PUT /api/feature-flags/{key}/enabled` changes the enabled state. Example body: `{ "isEnabled": true }`.
- `GET /health` reports API and database-provider availability.
- SignalR hub: `/hubs/feature-flags`; update event: `FeatureFlagChanged`.

In Development, the OpenAPI document is available at `/openapi/v1.json`.
