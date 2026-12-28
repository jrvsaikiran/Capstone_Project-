# Implementation plan: pink accent colour (EPMCDMETST-84285)

## Scope
Change the app's accent colour from orange to pink. No layout, wording or behaviour changes.

## Jira mapping
| Key | Type | Summary |
|---|---|---|
| EPMCDMETST-84282 | Epic | Change the app's accent colour from orange to pink |
| EPMCDMETST-84285 | Story | See the app in pink |
| EPMCDMETST-84284 | Task | Replace orange colour values with pink |
| EPMCDMETST-84283 | Task | Update the theme test to check for pink |

Note: these keys are taken from the planning conversation and were not re-verified in Jira while writing this plan.

## Ordered steps

### 1. Update colours in `index.html` (EPMCDMETST-84284)
| Used for | From | To |
|---|---|---|
| `--primary` (Add button, focus outline) | `#c2410c` | `#be185d` |
| `--primary-dark` (hover, badge text) | `#9a3412` | `#9d174d` |
| Total card gradient end | `#9a3412` | `#9d174d` |
| Category badge background | `#fff7ed` | `#fdf2f8` |

Done when a search of `index.html` for `#c2410c`, `#9a3412` and `#fff7ed` returns no matches.

### 2. Update `tests/e2e/theme.spec.js` (EPMCDMETST-84283)
- Change expected colour values to the pink shades (including any RGB forms).
- Rename test names that refer to orange.
- Leave other tests unchanged.

### 3. Verify (EPMCDMETST-84285)
- Run the full end-to-end test suite; all tests pass.
- Visually check the Add button (normal, hover), focus outline, category badge and Total card.
- Confirm adding, deleting, clearing and saving expenses behave as before.

## Out of scope
- Making the faded "Total spent" label solid white (not approved).
- All other gaps and enhancements identified during analysis.

## Risk
The faded "Total spent" label is estimated at about 4.3:1 contrast on the lighter end of the pink gradient, below the 4.5:1 guideline. This is a calculation, not a measurement.
