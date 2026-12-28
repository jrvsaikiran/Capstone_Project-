// Acceptance criteria of EPMCDMETST-84285 (pink accent colour)
const { test, expect } = require('@playwright/test');

const PINK = 'rgb(190, 24, 93)';        // #be185d
const PINK_DARK = 'rgb(157, 23, 77)';   // #9d174d
const BADGE_BG = 'rgb(253, 242, 248)';  // #fdf2f8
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

test('Add button is pink and darker on hover', async ({ page }) => {
  const button = page.getByTestId('add-expense-btn');
  await expect(button).toHaveCSS('background-color', PINK);
  await button.hover();
  await expect(button).toHaveCSS('background-color', PINK_DARK);
});

test('keyboard focus outline is pink on input, dropdown and button', async ({ page }) => {
  await page.getByTestId('description-input').focus();
  for (const id of ['description-input', 'amount-input', 'category-select', 'add-expense-btn']) {
    const element = page.getByTestId(id);
    await expect(element).toBeFocused();
    await expect(element).toHaveCSS('outline-color', PINK);
    await page.keyboard.press('Tab');
  }
});

test('total card gradient runs from pink to dark pink', async ({ page }) => {
  await expect(page.locator('.total-card')).toHaveCSS(
    'background-image', `linear-gradient(135deg, ${PINK}, ${PINK_DARK})`);
});

test('category badge has dark pink text on a light pink background', async ({ page }) => {
  await addExpense(page);
  const badge = page.locator('.badge');
  await expect(badge).toHaveCSS('color', PINK_DARK);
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
