# PetOmi Web

React 19, TypeScript, Vite, TanStack Query and Tailwind 4 for pet owners, clinics and admins. The backend is `apps/api/PetOmiPlatform`.

## Commands

Run from this folder. Node 22.4 or later.

- `npm run dev`: http://localhost:5173, one of the few origins the API accepts. `VITE_API_BASE_URL` names the API; without it http://localhost:5273/api.
- `npm test`, `npm run lint`, `npm run build` (checks the types first). CI runs all three.

## Structure

`pages → components → hooks → services → lib`; a folder uses only what stands to the right of it, and ESLint checks that.

- **pages**: one per route in `src/routes/index.tsx`, loaded when it is opened. A page puts parts together and stays small.
- **components**: `ui` for general parts, `dashboard/<area>/<feature>` for parts of a page, `guards` for access.
- **hooks**: data and mutations that several components share.
- **services**: one function per endpoint, always in the form `api.get(\`/path/${id}\`, { params })` with `unwrapResponse<Type>(response)`. `tests/contract.test.ts` reads this form and compares paths, parameters, bodies and answers with the snapshots of the API. When it fails, correct the service or its type, not the test.
- **lib**: everything without React.

## Conventions

- `api` for signed-in users, `publicApi` for signing in and for links from emails, where a 401 is an answer and not an expired session. Only `lib/session.ts` renews or ends a session: a refresh token works once, and the API takes a second use for theft.
- The API sends times in UTC, partly without a zone. `lib/apiDates.ts` adds it to everything that arrives, so `new Date(value)` is right everywhere. Date and start time of an appointment are on the clock of the clinic: use `lib/appointments.ts`.
- `lib/format.ts` shows dates and numbers, `lib/parseInput.ts` reads what people type ("200.000", "4,5").
- Query keys come from `lib/queryKeys.ts` and are nested, so one `invalidateQueries` reaches an area. Refresh in `onSettled` when a refusal means that somebody else was faster (400, 404, 409).
- A failed request looks different from an empty list: `ErrorState` with a retry. Every mutation tells the user why it failed: `getErrorMessage(error, "…")`.
- Dialogs use `ui/Modal` and exist only while they are open, so their forms start fresh without an effect. Do not copy query data into state; mount the form when the data is there and give it a `key`.
- A null in a request means "leave it as it is" to most update endpoints; they cannot clear a field yet.
- The React Compiler memoizes. Write `useMemo` and `useCallback` only when an effect needs a stable value.
- Text on screen is Vietnamese. Labels for codes of the API are in `lib/clinicDisplay.ts` and `lib/petDisplay.ts`.

## Tests

Test what the user sees and what goes to the API: render the page or dialog and answer with `fakeApi` from `src/test/fakeApi.ts`. A call without an answer fails the test; nothing reaches a real server. The tests run on Vietnamese time.
