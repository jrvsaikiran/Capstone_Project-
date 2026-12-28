# Implementation Plan: EPMCDMETST-84233 - Orange accent colour

| Jira key | Type | Summary |
|---|---|---|
| EPMCDMETST-84230 | Epic | Change the Expense Tracker accent colour to orange |
| EPMCDMETST-84233 | Story | Show the app's accent colour in orange |
| EPMCDMETST-84231 | Task | Replace indigo/purple colour values with orange |
| EPMCDMETST-84232 | Task | Verify the orange colour change |

## Scope

Change colour values in `index.html` only. No layout, text, behaviour or other changes.

## Ordered steps

### 1. Replace colour values (EPMCDMETST-84231)

| Where in `index.html` | Current | New |
|---|---|---|
| `--primary` | `#4f46e5` | `#c2410c` |
| `--primary-dark` | `#4338ca` | `#9a3412` |
| Total card gradient end | `#7c3aed` | `#9a3412` |
| Category badge background | `#eef2ff` | `#fff7ed` |

Done when all four values are replaced, a search for the old values returns no matches, and the file has no other changes.

### 2. Verify (EPMCDMETST-84232)

With at least one expense listed, check in a browser:

1. The Add button background is `#c2410c`, and `#9a3412` on hover.
2. The focus outline on inputs, dropdown and buttons is `#c2410c`.
3. The total card gradient runs from `#c2410c` to `#9a3412`.
4. The category badge has `#9a3412` text on a `#fff7ed` background.
5. Page background, general text, delete buttons, error messages and success message are unchanged.
6. Layout, text and behaviour are unchanged.

Then run the existing tests; they must pass.

Check the contrast of the faded "Total spent" label and record the result. It may fall slightly below 4.5:1. Any fix is outside this change and needs approval.

### 3. Accept (EPMCDMETST-84233, EPMCDMETST-84230)

Accept the Story once the checks in step 2 pass, then close the Epic.

## Rollback

Revert the commit that changes `index.html`.
