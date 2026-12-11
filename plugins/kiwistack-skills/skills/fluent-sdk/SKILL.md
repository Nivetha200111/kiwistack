---
name: fluent-sdk
description: Source-driven ServiceNow development with the ServiceNow SDK (now-sdk) and the Fluent language. Covers working in an SDK project the user has set up, the metadata Fluent supports, build and install, and keeping the repo complete alongside UI Builder records. Use for tables, roles, ACLs, business rules, script includes, client scripts, UI policies, UI actions, properties and ATF tests.
disable-model-invocation: true
---

# ServiceNow SDK and Fluent

Fluent is a TypeScript-based language that compiles to ServiceNow metadata. The SDK CLI (`now-sdk`, from the npm package `@servicenow/sdk`) builds it and installs the app on an instance. Source lives in git, so every change is reviewable as a diff.

**The installed SDK is the source of truth for the API.** Read the type definitions in `node_modules/@servicenow/sdk` (the `core` and `global` exports) before you write a construct. APIs change between SDK versions. If the docs and the types disagree, the types win.

## What goes in Fluent

Use Fluent for anything the installed SDK exports: typically `Table` and columns, `Role`, `Acl`, `BusinessRule`, `ScriptInclude`, `ClientScript`, `UiPolicy`, `UiAction`, `Property`, `CrossScopePrivilege`, ATF tests, and on newer SDKs flows and UI pages.

UI Builder pages are not in Fluent. Build them in UI Builder, or with the full kiwistack plugin's page tools.

## Project setup

Do this once per app.

1. The user creates the SDK project, in an empty folder, with the app's name and scope. If there is no project yet, say so and stop: don't create one yourself.
   - The SDK can also convert an existing app into a project. The user runs that step too.
2. The user connects the project to their dev instance. Never run the sign-in step, and never ask for or type credentials. At the start of the task, check that the project is already connected, so an otherwise unattended run doesn't stall. If it isn't, stop and say what's missing.
3. Commit the scaffold.

## The loop

1. Write the ATF test first, in Fluent where the installed SDK supports it.
2. Write the metadata in `src/fluent/**/*.now.ts`, and keep server code in plain `.js` or `.ts` modules that the Fluent files import. Each record gets a stable `$id: Now.ID['<descriptive-key>']`. Never reuse or rename keys, or the SDK creates duplicates.
3. `now-sdk build`. Fix every error.
4. `now-sdk install` deploys to the user's dev instance. Ask before each install.
5. Run the ATF suite on the instance, then check the result yourself: the records, the page and the update set.

## Keeping source complete

UI Builder records live on the instance and in the `kiwi/` update set, not in the repo. When the page is done:
- If the installed SDK can pull instance metadata into the project, ask the user to run that step, then commit the generated files.
- If it can't, record the update set name in the repo (for example in `docs/instance-artifacts.md`), so the two halves travel together.
- Mention this in the reply. A mismatch between repo and instance is the most common way source-driven work loses changes.

## Pitfalls

- An SDK install moves the whole application. Don't mix in a hand-edited update set for the same records.
- Deleting a Fluent record removes it on the next install. Treat deletes as needing the user's go-ahead, and say so before installing.
- Keep business logic out of the `.now.ts` files. Import it, so it can be read and tested on its own.
