# CLAUDE.md: Order Portal (Training)

This is a training project for a course. The learners are professional developers learning to work with Claude Code. All data is made up.

## Stack

- Back end: .NET 10 (C# 14), ASP.NET Core Web API with controllers, in src/OrderPortal.Api
- Tests: xUnit in tests/OrderPortal.Api.Tests, including integration tests with WebApplicationFactory
- Front end: Angular 21 with standalone components, in web/order-portal-web (no server-side rendering)
- Database (from Class 4): Entity Framework Core with SQL Server 2019, practice database only
- Version control: Git, local repository only

## Who writes the code

- Claude Code writes every line of code and runs every command. The learners review and approve.
- Never ask the learner to edit a file, paste code or run a command themselves. Propose it, then do it after approval.

## How to work

1. Plan first. Before changing anything, explain the plan: files to add or change, commands to run, and how it will be tested. Wait for approval.
2. Small steps. Build only what was asked. No extra features, no unrelated refactoring.
3. Show each change before saving it.
4. Every acceptance criterion gets at least one test.
5. Run the tests and report the results in plain words.
6. Long-running processes (the API, the Angular dev server) run in the background.
7. Commit messages start with the story ID, for example "US-01 Show my price list".

## Database safety (our company databases are centralised)

- Only ever connect to the practice database configured in dotnet user-secrets for this project. Never to any other database or server.
- Never put connection strings, user names or passwords in code, in appsettings files, in git, in logs or in your replies.
- Never run migrations, DDL, DELETE, UPDATE or TRUNCATE against any database except the practice database, and always ask first.
- Never read or copy real company data. Use made-up seed data only.
- Oracle is not used in this project unless the trainer says so.

## Never

- Never push to a remote, change git settings, or delete files without asking.
- Never install global tools or new packages without asking.
- Never add real names, emails, prices, company data, passwords or keys.
