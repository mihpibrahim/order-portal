# Order Portal (Training)

A training project for a Claude Code course. All data is made up.

## Layout

- `src/OrderPortal.Api`: ASP.NET Core Web API (.NET 10, controllers, OpenAPI)
- `tests/OrderPortal.Api.Tests`: xUnit tests, including integration tests
- `web/order-portal-web`: Angular 21 app (standalone components, routing, SCSS, no SSR)

There is no database yet.

## Common commands

- Build and test the API: `dotnet test OrderPortal.sln`
- Run the API: `dotnet run --project src/OrderPortal.Api`
- Build the web app: `cd web/order-portal-web` then `npx ng build`
- Run the web app: `cd web/order-portal-web` then `npm start`

See `CLAUDE.md` for the working rules.
