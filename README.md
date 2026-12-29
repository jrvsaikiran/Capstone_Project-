# Personal Expense Tracker (MVP)

A lightweight, responsive expense tracker built with plain HTML, CSS and JavaScript.
There is no backend and no build step. Data is stored in your browser's `localStorage`.

## Features

- Add an expense with a description, amount and category
- Input validation with inline error messages
- Summary cards: total spent, number of expenses, top category
- Expense list, newest first, with delete buttons (confirmation prompt)
- "Clear all" option
- Data persists across page reloads
- Responsive layout (desktop table, mobile cards)
- Amounts stored as integer minor units (paise/cents) to avoid floating-point errors
- `data-testid` attributes on key elements for automated testing

## Project structure

```
expense-tracker/
├── index.html   # UI and styles
├── script.js    # Logic: validation, localStorage, rendering
├── package.json # Local server and Playwright scripts
├── playwright.config.js
├── tests/
│   └── e2e/
│       ├── expense.spec.js      # Features and saved data
│       └── green-theme.spec.js  # Colour theme
└── README.md
```

## Run locally

### Option 1: open the file directly
1. Download or clone the project.
2. Double-click `index.html`, or drag it into your browser.

### Option 2: use a local web server (recommended)

With Node.js:
```bash
npx serve .
# then open the URL shown, usually http://localhost:3000
```

With Python 3:
```bash
python -m http.server 8080
# then open http://localhost:8080
```

With VS Code: install the **Live Server** extension, right-click `index.html`
and choose **Open with Live Server**.

## Playwright E2E tests

Requirements: Node.js 18 or later. The commands below work in PowerShell.

Install dependencies (once):

```powershell
npm.cmd install
```

Install Chromium (once):

```powershell
npx.cmd playwright install chromium
```

Run the tests and watch them in Chromium (Playwright starts the app on port 8080
automatically):

```powershell
npm.cmd run test:e2e:headed
```

Open the HTML report after a run:

```powershell
npm.cmd run test:report
```

On macOS or Linux, use `npm` and `npx` instead of `npm.cmd` and `npx.cmd`.

## Usage

1. Enter a **Description**, an **Amount** (up to 2 decimals) and a **Category**.
2. Click **Add**. The expense appears in the list and the summary updates.
3. Click **Delete** on a row and confirm to remove it.
4. Refresh the page. Your data is still there.

## Validation rules

| Field | Rule |
|---|---|
| Description | Required, max 100 characters |
| Amount | Required, greater than 0, max 2 decimals, up to 9,999,999.99 |
| Category | Required, one of the listed categories |

## Test hooks (`data-testid`)

| Element | `data-testid` |
|---|---|
| Description input | `description-input` |
| Amount input | `amount-input` |
| Category select | `category-select` |
| Add button | `add-expense-btn` |
| Total card | `total-amount` |
| Expense count | `expense-count` |
| Top category | `top-category` |
| Expense table / empty state | `expense-table` / `empty-state` |
| Row / delete button | `expense-row-{id}` / `delete-btn-{id}` |
| Field errors | `description-error`, `amount-error`, `category-error` |

Deleting an expense opens a native `confirm()` dialog. In Playwright, accept it with
`page.once('dialog', d => d.accept())` before clicking delete.

## Reset data

Open the browser DevTools console and run:
```js
localStorage.removeItem('expenseTracker.expenses.v1');
location.reload();
```

## Limitations

- Data is stored per browser and per origin. It isn't synced across devices.
- Clearing browser data removes the expenses.
- There is no edit feature, authentication or export yet.

## Possible next steps

- Edit expenses
- Filter by month and category
- Export to CSV
- Move storage to a Node.js/Express and SQLite backend, as in the HLD/LLD
