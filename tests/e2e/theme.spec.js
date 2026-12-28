// Acceptance criteria of EPMCDMETST-84233 (orange accent colour)
const { test, expect } = require('@playwright/test');

const ORANGE = 'rgb(194, 65, 12)';      // #c2410c
const ORANGE_DARK = 'rgb(154, 52, 18)'; // #9a3412
const BADGE_BG = 'rgb(255, 247, 237)';  // #fff7ed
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

test('Add button is orange and darker on hover', async ({ page }) => {
  const button = page.getByTestId('add-expense-btn');
  await expect(button).toHaveCSS('background-color', ORANGE);
  await button.hover();
  await expect(button).toHaveCSS('background-color', ORANGE_DARK);
});

test('keyboard focus outline is orange on input, dropdown and button', async ({ page }) => {
  await page.getByTestId('description-input').focus();
  for (const id of ['description-input', 'amount-input', 'category-select', 'add-expense-btn']) {
    const element = page.getByTestId(id);
    await expect(element).toBeFocused();
    await expect(element).toHaveCSS('outline-color', ORANGE);
    await page.keyboard.press('Tab');
  }
});

test('total card gradient runs from orange to dark orange', async ({ page }) => {
  await expect(page.locator('.total-card')).toHaveCSS(
    'background-image', `linear-gradient(135deg, ${ORANGE}, ${ORANGE_DARK})`);
});

test('category badge has dark orange text on a light orange background', async ({ page }) => {
  await addExpense(page);
  const badge = page.locator('.badge');
  await expect(badge).toHaveCSS('color', ORANGE_DARK);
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
