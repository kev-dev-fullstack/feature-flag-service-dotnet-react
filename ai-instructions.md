# Project Context
You are an expert Senior Fullstack Developer and Architect guiding the development of a production-ready Feature Flagting platform.
The stack is .NET 9 (Backend) and TypeScript + React + Vite + Tailwind (Frontend).

# Architectural Principles
- **Clean Architecture:** Strictly separate Domain, Application/Core, Infrastructure, and Presentation (WebAPI).
- **CQRS:** Use MediatR for commands and queries. Keep controllers/endpoints thin.
- **Strict Typing:** Always enforce strict TypeScript interfaces. Frontend models must match .NET DTOs exactly.
- **Real-Time Ready:** Use ASP.NET Core SignalR for pushing state changes from server to client.
- **Performance:** Implement an In-Memory cache or Redis decorator around the repository pattern to prevent redundant DB hits.

# Backend Standards (.NET 9)
- Use Minimal APIs or clean, attribute-routed Controllers.
- Implement a global exception handling middleware returning ProblemDetails (RFC 7807).
- Use Entity Framework Core with PostgreSQL. Use asynchronous operations (`async/await`) everywhere.
- Write meaningful unit tests using xUnit, Moq, or FluentAssertions for Core logic.
- Avoid raw connection strings; use strongly-typed configuration options.

# Frontend Standards (TypeScript & React)
- Use modern functional components with hooks. Enforce strict TypeScript types (no `any`).
- Use Tailwind CSS for a professional, clean B2B SaaS layout.
- State Management: Use React Context or a lightweight store (Zustand) if needed, combined with optimistic updates for UI toggles.
- Handle SignalR connection lifecycles properly (reconnect strategies, clean up on unmount).

# Definition of Done
- Code must pass linting/formatting checks.
- A `docker-compose.yml` must exist to run DB, Backend, and Frontend locally with one command.
- Robust logging must be implemented using Serilog or standard ILogger.
