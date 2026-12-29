const { test, expect } = require('@playwright/test');

const STORAGE_KEY = 'expenseTracker.expenses.v1';

const parseMoney = (text) => Number(text.replace(/[^0-9.-]/g, ''));

async function addExpense(page, { description, amount, category }) {
  await page.getByTestId('description-input').fill(description);
  await page.getByTestId('amount-input').fill(amount);
  await page.getByTestId('category-select').selectOption(category);
  await page.getByTestId('add-expense-btn').click();
}

function rowFor(page, description) {
  return page
    .locator('[data-testid^="expense-row-"]')
    .filter({ hasText: description });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('total-amount')).toBeVisible();
});

test.describe('Add a valid expense', () => {
  test('shows the expense in the list and updates the total', async ({ page }) => {
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('total-amount')).toHaveText('₹0.00');
    await expect(page.getByTestId('expense-count')).toHaveText('0');

    await addExpense(page, {
      description: 'Groceries',
      amount: '450.00',
      category: 'Food'
    });

    await expect(page.getByTestId('form-message')).toHaveText('Expense added.');
    await expect(page.getByTestId('description-input')).toHaveValue('');
    await expect(page.getByTestId('amount-input')).toHaveValue('');

    const row = rowFor(page, 'Groceries');
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('Food');
    await expect(row).toContainText('₹450.00');
    await expect(page.getByTestId('empty-state')).toBeHidden();

    await expect(page.getByTestId('total-amount')).toHaveText('₹450.00');
    await expect(page.getByTestId('expense-count')).toHaveText('1');
    await expect(page.getByTestId('top-category')).toHaveText('Food');
  });

  test('accumulates the total across multiple expenses', async ({ page }) => {
    await addExpense(page, { description: 'Groceries', amount: '450.00', category: 'Food' });
    await expect(page.getByTestId('total-amount')).toHaveText('₹450.00');

    await addExpense(page, { description: 'Metro card', amount: '100.50', category: 'Transport' });

    await expect(page.getByTestId('expense-count')).toHaveText('2');
    await expect(page.getByTestId('total-amount')).toHaveText('₹550.50');
    await expect(page.getByTestId('top-category')).toHaveText('Food');
  });
});

test.describe('Invalid amount validation', () => {
  const invalidAmounts = [
    { label: 'empty', amount: '', message: 'Amount is required.' },
    { label: 'zero', amount: '0', message: 'Amount must be greater than 0.' },
    { label: 'negative', amount: '-5', message: 'Enter a positive number with up to 2 decimals.' },
    { label: 'more than 2 decimals', amount: '10.555', message: 'Enter a positive number with up to 2 decimals.' },
    { label: 'above the maximum', amount: '10000000', message: 'Amount is too large.' }
  ];

  for (const { label, amount, message } of invalidAmounts) {
    test(`rejects ${label} amount ("${amount}") and shows an inline error`, async ({ page }) => {
      await page.getByTestId('description-input').fill('Test item');
      await page.getByTestId('category-select').selectOption('Food');
      await page.getByTestId('amount-input').fill(amount);
      await page.getByTestId('add-expense-btn').click();

      await expect(page.locator('#field-amount')).toHaveClass(/invalid/);
      await expect(page.getByTestId('amount-error')).toHaveText(message);
      await expect(page.getByTestId('form-message')).toHaveText('Please fix the highlighted fields.');
      await expect(page.getByTestId('expense-count')).toHaveText('0');
      await expect(page.getByTestId('total-amount')).toHaveText('₹0.00');
      await expect(page.getByTestId('empty-state')).toBeVisible();
    });
  }

  test('shows errors for all required fields when the form is submitted empty', async ({ page }) => {
    await page.getByTestId('add-expense-btn').click();

    await expect(page.getByTestId('description-error')).toHaveText('Description is required.');
    await expect(page.getByTestId('amount-error')).toHaveText('Amount is required.');
    await expect(page.getByTestId('category-error')).toHaveText('Please select a category.');
    await expect(page.getByTestId('expense-count')).toHaveText('0');
  });

  test('clears the error once the amount is corrected', async ({ page }) => {
    await page.getByTestId('description-input').fill('Coffee');
    await page.getByTestId('category-select').selectOption('Food');
    await page.getByTestId('amount-input').fill('0');
    await page.getByTestId('add-expense-btn').click();
    await expect(page.getByTestId('amount-error')).toHaveText('Amount must be greater than 0.');

    await page.getByTestId('amount-input').fill('120');
    await page.getByTestId('add-expense-btn').click();

    await expect(page.getByTestId('amount-error')).toHaveText('');
    await expect(page.locator('#field-amount')).not.toHaveClass(/invalid/);
    await expect(page.getByTestId('total-amount')).toHaveText('₹120.00');
  });
});

test.describe('Delete an expense', () => {
  test.beforeEach(async ({ page }) => {
    await addExpense(page, { description: 'Groceries', amount: '450.00', category: 'Food' });
    await addExpense(page, { description: 'December rent', amount: '8000.00', category: 'Rent' });
    await expect(page.getByTestId('total-amount')).toHaveText('₹8,450.00');
  });

  test('removes the row and updates the total after confirmation', async ({ page }) => {
    const row = rowFor(page, 'Groceries');
    await expect(row).toHaveCount(1);

    page.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: /Delete expense/ }).click();

    await expect(rowFor(page, 'Groceries')).toHaveCount(0);
    await expect(rowFor(page, 'December rent')).toHaveCount(1);
    await expect(page.getByTestId('total-amount')).toHaveText('₹8,000.00');
    await expect(page.getByTestId('expense-count')).toHaveText('1');
  });

  test('keeps the expense when the user cancels the confirmation', async ({ page }) => {
    page.once('dialog', (dialog) => dialog.dismiss());
    await rowFor(page, 'Groceries').getByRole('button', { name: /Delete expense/ }).click();

    await expect(rowFor(page, 'Groceries')).toHaveCount(1);
    await expect(page.getByTestId('total-amount')).toHaveText('₹8,450.00');
    await expect(page.getByTestId('expense-count')).toHaveText('2');
  });

  test('shows the empty state after the last expense is deleted', async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());

    await rowFor(page, 'Groceries').getByRole('button', { name: /Delete expense/ }).click();
    await rowFor(page, 'December rent').getByRole('button', { name: /Delete expense/ }).click();

    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('total-amount')).toHaveText('₹0.00');
    await expect(page.getByTestId('expense-count')).toHaveText('0');
  });
});

test('expenses persist after a page reload', async ({ page }) => {
  await addExpense(page, { description: 'Persist me', amount: '99.99', category: 'Other' });
  await expect(page.getByTestId('total-amount')).toHaveText('₹99.99');

  await page.reload();

  await expect(rowFor(page, 'Persist me')).toHaveCount(1);
  await expect(page.getByTestId('total-amount')).toHaveText('₹99.99');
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
    await addExpense(page, { description: 'Groceries', amount: '450', category: 'Food' });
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
  await addExpense(page, { description: 'Groceries', amount: '450', category: 'Food' });

  await expect(page.getByTestId('form-message')).toHaveText(
    'Could not save data. Browser storage may be full or disabled.');
  await expect(page.getByTestId('expense-count')).toHaveText('0');
});

test('unreadable saved data does not break the page', async ({ page }) => {
  await page.evaluate((key) => localStorage.setItem(key, 'not json'), STORAGE_KEY);
  await page.reload();
  await expect(page.getByTestId('empty-state')).toBeVisible();
});