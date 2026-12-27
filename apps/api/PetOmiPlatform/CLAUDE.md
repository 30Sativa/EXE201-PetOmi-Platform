# PetOmi API

.NET 10 backend for the web app, the mobile app and the Python AI service (`apps/web`, `apps/mobile`, `apps/ai-service`).

## Commands

Run from this folder.

- Build: `dotnet build PetOmiPlatform.slnx`
- Test: `dotnet test PetOmiPlatform.slnx`. The integration tests need SQL Server LocalDB on Windows, or `PETOMI_TEST_SQLSERVER` set to a connection string; without a server they are skipped, and in CI they fail.
- The integration tests compare whole conversations with the API with `tests/PetOmiPlatform.IntegrationTests/Snapshots`. After a failure, compare `*.received.snap` with the committed file. After an intended change, run the tests once with `UPDATE_SNAPSHOTS=1` and review the diff. The snapshots record what the API does, including known defects; they are not a specification.

A push to `main` that touches this folder deploys to production.

## Architecture

`API → Application → Domain`, and `Infrastructure` implements the interfaces of the inner two.

- **Domain**: `*Domain` classes own the business rules. Change their state through their methods. No packages.
- **Application**: one MediatR request and handler per use case, in `Features/<Feature>/{Command,Query,Handler,Validation,DTOs,Mappers,Services}`. Services that several features use are in `Services`; what Infrastructure implements for this layer is in `Interfaces`.
- **Infrastructure**: EF Core, external services, background services. EF entities stay here; `Mappers` translate them to domain classes.
- **API**: controllers read the request, send it and wrap the result in `BaseResponse`. Protocol work stays here: cookies and redirects, webhook signatures, file uploads, SignalR, the Excel file.

`ArchitectureTests` check the parts of this that a machine can check, including that a file is named after its type and that the namespace is the folder.

## Conventions

- Logic that two handlers need goes into a class in the feature's `Services`, registered in `DependencyInjection.cs`. Add an interface only for something Infrastructure implements or a test has to replace; some older services have one without that reason.
- A response built in more than one place gets an extension method in the feature's `Mappers`.
- Every request runs in one transaction (`TransactionBehavior`), unless it is an `INonTransactionalRequest`, so a handler never sends another request. The behaviour also saves; call `SaveChangesAsync` in a handler only when a later step needs the rows.
- Work that must not start before the data is visible to others goes into `IUnitOfWork.AfterCommit`. New emails and deletions in Cloudinary belong there too, because they cannot be rolled back; the existing ones do not do this yet.
- An exception rolls the transaction back, including anything the handler recorded about the failure.
- Throw the exceptions in `Application/Exceptions` or `DomainException`; `ExceptionMiddleware` turns them into status codes and logs them. Any other exception becomes a 500.
- Store and compare times in UTC. The users are in Vietnam (UTC+7), so "today" and fixed hours need a conversion.
- Reading a value, changing it and saving it loses updates when two requests do it at once. Where that costs money, stock or a booked time, read the row with `GetByIdForUpdateAsync`, which makes the others wait, or use one conditional `UPDATE`, as `TryClaimAsync` does for payments. Lock several rows in a fixed order, and add a test to `ConcurrencyScenario`.
- Put values into links with `Uri.EscapeDataString`; tokens contain `+` and `/`.
- Use `CurrentUserId` from `BaseController` for the caller, and `ClinicRoleGuard` for access to a clinic.
- Never log requests or their content: they hold passwords, tokens and medical data.

## Database

The schema is written by hand in `/database/script`; there are no EF migrations. A schema change needs a new numbered script, the entity in `Persistence/Entities`, its mapping in `PetOmniDbContext` and the `Mappers`. The integration tests build their database from these scripts, except the demo data, so they notice when these disagree.

`DATETIME` columns are accurate to about 3 ms: rows created together have no reliable order.
