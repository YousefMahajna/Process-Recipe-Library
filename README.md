# Process Recipe Library

The ordinary [Library URL](https://yousefmahajna.github.io/Process-Recipe-Library/) retains its existing Viewer / Editor controls and browser role preference.

When opened from [Process Lab](https://yousefmahajna.github.io/interconnect-process-lab/), the Library receives only the selected email in the URL fragment and reads the current shared permission list and policy. Viewer is read-only; Editor, Manager and Administrator use the Library's existing Editor capabilities. The header shows the selected person's name, email and access level, plus a back link. Hub entry hides the role-switch buttons and ignores stored legacy role preferences and any role/name supplied in the URL.

Denied access, invalid email or failed permission lookup blocks hub entry with a Retry button. No database reads start before the permission check succeeds. Permission changes apply on reload. Internal tabs preserve the email handoff and page choice when reloading. The hub still selects an email without verifying ownership: this is not NVIDIA SSO or server-side authorization. Firebase access continues to depend on the existing database configuration, which is unchanged.

Hub recovery drafts are scoped by email and permission level. A Viewer does not recover an Editor draft or legacy draft, and cannot switch to Editor through recovery. Returning to the original level preserves access to that person's drafts. The existing database store, ETag concurrency checks, history and backup behavior remain; a Viewer guard blocks every store mutation and non-GET database request. No database migration or live data update is part of this change.

When GitHub explicitly reports an exhausted anonymous API quota, the permission reader falls back to the same public `main/platforms.json` on `raw.githubusercontent.com`, with browser caching disabled and a fresh request URL. Other API errors still block entry, as do invalid, denied or unavailable fallback responses. No stored role or browser draft substitutes for the shared permission list.

Run `node --test tests/*.test.cjs` with Node 24. Tests cover current shared permissions, all role mappings, forged URL parameters, denied access, failed lookups and quota fallback. Separate mocked browser checks validated the actual hub link, regular role controls, all Library tabs and reloads, Viewer write guards, role-separated drafts, Editor saves and failed-save draft retention. No live writes were used for validation.


## Role-based header and equipment pictures (20.11.26b)

Process Lab Administrator gets Refresh, New recipe, Backup, Choose backup folder, Deleted recipes, Recover draft and Import. Editors and Managers get Refresh and New recipe; Viewers get Refresh. The header role badge now distinguishes Administrator. Recipe Edit controls remain available to Editors. Standalone links have a Process Lab link for named access instead of a toolbar role-switch button; an existing standalone Editor session retains editing but has no administrator tools. Backup/import/recovery entry points also check the administrator level. These are application UI checks against the existing hub policy, not a new server authentication migration. Existing public Firebase rules remain unchanged.

Each individual tool and jig can have up to three pictures with captions. Editors upload/reorder/remove them within recipe Edit and Save; Viewers can open the saved pictures in the existing photo viewer. Existing recipe-level photos remain separate. Images use the same shared image store, save transaction, history and backups. Removing a picture unlinks it; retained recipe history and deleted-recipe recovery keep their images. Existing records need no migration. Validation rejects more than three equipment pictures and missing references before writing.

Validation: 14 Node tests and mocked browser checks of the toolbar role matrix, admin-handler guards, upload/caption/fourth-picture rejection, shared save/reload/viewer display and retention of original fields/photos. No production data is modified by these checks or by the deployment.


## Stage navigation and search (21.11.26a)

Clicking a product-flow stage in view mode opens recipes from the same product and stage. Case, whitespace, underscores and hyphens are normalized for exact matching; partial names and other products are excluded. An explicit linked recipe can map a differently named flow step to that recipe's stage. Stages without a matching recipe retain their detail panel with a clear unavailable message. Editing a flow still selects the step for editing rather than navigating away.

When the matching stage has multiple flavors, the Recipes page asks the user to choose a flavor before displaying its recipe; the pending selection survives a reload. Common All flavors recipes open directly when no flavor choice is needed. Existing matching-recipe tabs remain available. The global Search all recipes field is above the Product/Stage/Flavor selectors and continues to search the whole library.

Validation: 17 Node tests including exact product/stage matching; mocked browser coverage of single-recipe navigation, multiple flavors, reload, missing recipes, global search position/scope and Viewer access. This release changes navigation only and does not create or modify recipes or stored flow links.


## Multiple recipes per flow step — Rev 08.12.26b

In Product flow, choose Edit flow, select a step, and use the Linked recipes checklist to select recipes for its different flavors. Search by stage, recipe name, or flavor. Save flow to store the selections. Clicking that step opens a chooser containing only the selected recipes; choose the recipe for your flavor. Existing single-link and automatic stage behavior remains supported until you change the checklist. Clearing every checkbox explicitly removes all links, including after reload. Missing selected recipes remain visible in the editor for removal.

Recipe selections are retained in shared flow saves, flow history, and full backups. Concurrent edits to the same flow still stop with the working draft retained. No live recipe or flow data was changed as part of this release; changes take effect when an editor saves a flow.

Validation: 30 repository tests passed, including seven new multi-recipe-link checks. The broader local suite passed 97 tests. A localhost Chrome check covered search, product filtering, saving and reloading two links, full backup equality, choosing the exact recipe, clearing links across Firebase empty-array removal, and narrow-screen layout. No production database writes were used in these checks.
