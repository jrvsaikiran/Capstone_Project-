# Implementation plan: green accent colour (EPMCDMETST-84393)

## Jira

| Key | Type | Summary |
|---|---|---|
| EPMCDMETST-84392 | Epic | Change the Expense Tracker accent colour from orange to green |
| EPMCDMETST-84394 | Story | As a user, I want the app's accent colour to be green so that it has the preferred look |
| EPMCDMETST-84393 | Task | Change the orange colour values to green in index.html |
| EPMCDMETST-84395 | Task | Verify the green colour change |

## Scope

Change the orange accent colour to green. Make no other changes.

- In scope: four colour values in `index.html`.
- Out of scope: layout, text, behaviour, stored data, `script.js`, tests, README and backlog items.
- Not approved: updating `tests/e2e/theme.spec.js`.

## Steps

### 1. Replace the colour values (EPMCDMETST-84393)

All edits are in the `<style>` block of `index.html`.

| Where | Current | New |
|---|---|---|
| `:root` `--primary` | `#c2410c` | `#15803d` |
| `:root` `--primary-dark` | `#9a3412` | `#166534` |
| `.summary .total-card` gradient end (hard-coded) | `#9a3412` | `#166534` |
| `.badge` background | `#fff7ed` | `#f0fdf4` |

Done when `index.html` no longer contains `#c2410c`, `#9a3412` or `#fff7ed`, and the diff changes colour values only.

### 2. Check appearance and behaviour (EPMCDMETST-84395)

- Add button, including hover, is green.
- Focus outline on the inputs, dropdown and buttons is green.
- Total card gradient and category badge are green.
- Delete buttons, error messages, page background and success message keep their current colours.
- Adding, deleting and clearing expenses work as before, and saved expenses still appear after reload.

### 3. Run the existing tests (EPMCDMETST-84395)

Run `npm run test:e2e`.

`tests/e2e/theme.spec.js` still expects orange. These tests are expected to fail:

- Add button is orange and darker on hover
- keyboard focus outline is orange on input, dropdown and button
- total card gradient runs from orange to dark orange
- category badge has dark orange text on a light orange background

The test `other colours are unchanged` and the tests in `tests/e2e/expense.spec.js` are expected to pass. Any other failure needs investigation.

The `e2e` workflow runs on pull requests to `main`, so it is expected to report a failure on the change.

### 4. Measure contrast (EPMCDMETST-84395)

Record the contrast of each text element on a green background against a 4.5:1 target for normal-size text. Check the faded "Total spent" label in particular, which is estimated to fall below the target at the lighter end of the gradient. Report any shortfall before changing further colours.

### 5. Review

Review the results on the pull request. Merging is a separate decision for a person.

## Open point

The theme tests stay failing while their update is not approved. Approving it would mean changing the expected colours, test names and comment in `tests/e2e/theme.spec.js`, under a new Jira task.
