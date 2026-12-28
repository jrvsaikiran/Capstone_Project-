// Acceptance criteria of EPMCDMETST-84394 (green accent colour)
const { test, expect } = require('@playwright/test');

const GREEN = 'rgb(21, 128, 61)';       // #15803d
const GREEN_DARK = 'rgb(22, 101, 52)';  // #166534
const BADGE_BG = 'rgb(240, 253, 244)';  // #f0fdf4
const DANGER = 'rgb(220, 38, 38)';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

async function addExpense(page) {
  await page.getByTestId('description-input').fill('Groceries');
  await page.getByTestId('amount-input').fill('450');
  await page.getByTestId('category-select').selectOption('Food');
  await page.getByTestId('add-expense-btn').click();
}

test('Add button is green and darker on hover', async ({ page }) => {
  const button = page.getByTestId('add-expense-btn');
  await expect(button).toHaveCSS('background-color', GREEN);
  await button.hover();
  await expect(button).toHaveCSS('background-color', GREEN_DARK);
});

test('keyboard focus outline is green on input, dropdown and button', async ({ page }) => {
  await page.getByTestId('description-input').focus();
  for (const id of ['description-input', 'amount-input', 'category-select', 'add-expense-btn']) {
    const element = page.getByTestId(id);
    await expect(element).toBeFocused();
    await expect(element).toHaveCSS('outline-color', GREEN);
    await page.keyboard.press('Tab');
  }
});

test('total card gradient runs from green to dark green', async ({ page }) => {
  await expect(page.locator('.total-card')).toHaveCSS(
    'background-image', `linear-gradient(135deg, ${GREEN}, ${GREEN_DARK})`);
});

test('category badge has dark green text on a light green background', async ({ page }) => {
  await addExpense(page);
  const badge = page.locator('.badge');
  await expect(badge).toHaveCSS('color', GREEN_DARK);
  await expect(badge).toHaveCSS('background-color', BADGE_BG);
});

test('other colours are unchanged', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 246, 251)');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(31, 41, 55)');

  await page.getByTestId('add-expense-btn').click();
  await expect(page.getByTestId('form-message')).toHaveCSS('color', DANGER);

  await addExpense(page);
  await expect(page.getByTestId('form-message')).toHaveCSS('color', 'rgb(5, 150, 105)');
  await expect(page.locator('.btn-delete')).toHaveCSS('color', DANGER);
  await expect(page.locator('.btn-delete')).toHaveCSS('background-color', 'rgb(254, 242, 242)');
});