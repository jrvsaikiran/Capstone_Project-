// Acceptance criteria of EPMCDMETST-84394 (green accent colour)
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const GREEN = 'rgb(21, 128, 61)';       // #15803d
const GREEN_DARK = 'rgb(22, 101, 52)';  // #166534
const BADGE_BG = 'rgb(240, 253, 244)';  // #f0fdf4
const DANGER = 'rgb(220, 38, 38)';
const ORANGES = ['rgb(194, 65, 12)', 'rgb(154, 52, 18)', 'rgb(255, 247, 237)'];
const STORAGE_KEY = 'expenseTracker.expenses.v1';
const CATEGORIES = ['Food', 'Transport', 'Rent', 'Utilities', 'Entertainment', 'Health', 'Other'];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

async function addExpense(page, description = 'Groceries', category = 'Food') {
  await page.getByTestId('description-input').fill(description);
  await page.getByTestId('amount-input').fill('450');
  await page.getByTestId('category-select').selectOption(category);
  await page.getByTestId('add-expense-btn').click();
}

test('theme variables hold the green values', async ({ page }) => {
  const values = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return [
      style.getPropertyValue('--primary').trim(),
      style.getPropertyValue('--primary-dark').trim()
    ];
  });
  expect(values).toEqual(['#15803d', '#166534']);
});

test('index.html no longer contains the orange values', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8').toLowerCase();
  for (const orange of ['#c2410c', '#9a3412', '#fff7ed']) {
    expect(html).not.toContain(orange);
  }
});

test('Add button is green and darker on hover', async ({ page }) => {
  const button = page.getByTestId('add-expense-btn');
  await expect(button).toHaveCSS('background-color', GREEN);
  await button.hover();
  await expect(button).toHaveCSS('background-color', GREEN_DARK);
  await page.mouse.move(0, 0);
  await expect(button).toHaveCSS('background-color', GREEN);
});

test('keyboard focus outline is green on every control', async ({ page }) => {
  await addExpense(page);
  const controls = [
    page.getByTestId('description-input'),
    page.getByTestId('amount-input'),
    page.getByTestId('category-select'),
    page.getByTestId('add-expense-btn'),
    page.getByTestId('clear-all-btn'),
    page.locator('.btn-delete')
  ];

  await controls[0].focus();
  for (const control of controls) {
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-color', GREEN);
    await page.keyboard.press('Tab');
  }
});

test('total card gradient is green', async ({ page }) => {
  await expect(page.locator('.total-card')).toHaveCSS(
    'background-image', `linear-gradient(135deg, ${GREEN}, ${GREEN_DARK})`);
});

test('every category badge is green', async ({ page }) => {
  for (const category of CATEGORIES) {
    await addExpense(page, `Item ${category}`, category);
  }
  const badges = page.locator('.badge');
  await expect(badges).toHaveCount(CATEGORIES.length);
  for (const badge of await badges.all()) {
    await expect(badge).toHaveCSS('color', GREEN_DARK);
    await expect(badge).toHaveCSS('background-color', BADGE_BG);
  }
});

for (const width of [1280, 700, 375]) {
  test(`no element renders in orange at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await addExpense(page);
    await expect(page.locator('.badge')).toHaveCount(1);

    const found = await page.evaluate((oranges) => {
      const properties = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'outlineColor'];
      return Array.from(document.querySelectorAll('body, body *')).flatMap((element) => {
        const style = getComputedStyle(element);
        return properties
          .filter((property) => oranges.some((orange) => style[property].includes(orange)))
          .map((property) => `${element.tagName}.${element.className}: ${property}`);
      });
    }, ORANGES);

    expect(found).toEqual([]);
  });
}

test('page, success, error and delete colours are unchanged', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 246, 251)');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(31, 41, 55)');

  await page.getByTestId('add-expense-btn').click();
  await expect(page.getByTestId('form-message')).toHaveCSS('color', DANGER);
  await expect(page.getByTestId('description-error')).toHaveCSS('color', DANGER);
  await expect(page.getByTestId('amount-input')).toHaveCSS('border-top-color', DANGER);

  await addExpense(page);
  await expect(page.getByTestId('form-message')).toHaveCSS('color', 'rgb(5, 150, 105)');

  const deleteButton = page.locator('.btn-delete');
  await expect(deleteButton).toHaveCSS('color', DANGER);
  await expect(deleteButton).toHaveCSS('background-color', 'rgb(254, 242, 242)');
  await deleteButton.hover();
  await expect(deleteButton).toHaveCSS('background-color', 'rgb(254, 226, 226)');
});

test('previously saved data loads without being rewritten', async ({ page }) => {
  const saved = JSON.stringify([
    { id: 'old-1', description: 'Old rent', amountMinor: 800000, category: 'Rent', date: '2026-01-15' }
  ]);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, saved]);
  await page.reload();

  await expect(page.locator('.badge')).toHaveText('Rent');
  await expect(page.getByTestId('total-amount')).toHaveText('₹8,000.00');
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(saved);
});

for (const { answer, count } of [{ answer: 'accept', count: '0' }, { answer: 'dismiss', count: '1' }]) {
  test(`Clear all respects the confirmation: ${answer}`, async ({ page }) => {
    await addExpense(page);
    page.once('dialog', (dialog) => dialog[answer]());
    await page.getByTestId('clear-all-btn').click();
    await expect(page.getByTestId('expense-count')).toHaveText(count);

    await page.reload();
    await expect(page.getByTestId('expense-count')).toHaveText(count);
  });
}

test('a failed save does not add the expense', async ({ page }) => {
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new Error('quota exceeded'); };
  });
  await addExpense(page);

  await expect(page.getByTestId('form-message')).toHaveText(
    'Could not save data. Browser storage may be full or disabled.');
  await expect(page.getByTestId('expense-count')).toHaveText('0');
});

test('unreadable saved data does not break the page', async ({ page }) => {
  await page.evaluate((key) => localStorage.setItem(key, 'not json'), STORAGE_KEY);
  await page.reload();
  await expect(page.getByTestId('empty-state')).toBeVisible();
});
