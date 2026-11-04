const { test, expect } = require('@playwright/test');
require('dotenv').config();

test.describe('Adactin Hotel E2E - Positive Flows', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://adactinhotelapp.com/', { waitUntil: 'domcontentloaded' });
    await page.fill('#username', process.env.ADACTIN_USER);
    await page.fill('#password', process.env.ADACTIN_PASS);
    await page.click('#login');
  });

  test('Valid Login & Dashboard Navigation', async ({ page }) => {
    await expect(page.locator('.login_title')).toContainText('Search Hotel');
    await expect(page.locator('#location')).toBeVisible();
  });

  test('Valid Hotel Search Routing', async ({ page }) => {
    await page.selectOption('#location', 'Sydney');
    await page.selectOption('#hotels', 'Hotel Creek');
    await page.selectOption('#room_type', 'Standard');
    await page.selectOption('#room_nos', '1');
    await page.fill('#datepick_in', '28/05/2026');
    await page.fill('#datepick_out', '30/05/2026');
    await page.selectOption('#adult_room', '2');
    await page.click('#Submit');
    
    await expect(page.locator('.login_title')).toContainText('Select Hotel');
    await expect(page.locator('#radiobutton_0')).toBeVisible();
  });

  test('End-to-End Booking and Order Generation', async ({ page }) => {
    await page.selectOption('#location', 'Sydney');
    await page.selectOption('#hotels', 'Hotel Creek');
    await page.selectOption('#room_type', 'Standard');
    await page.selectOption('#room_nos', '1');
    await page.fill('#datepick_in', '28/05/2026');
    await page.fill('#datepick_out', '30/05/2026');
    await page.selectOption('#adult_room', '2');
    await page.click('#Submit');
    
    await page.click('#radiobutton_0');
    await page.click('#continue');
    
    await page.fill('#first_name', 'Yousuf');
    await page.fill('#last_name', 'Siddiqi');
    await page.fill('#address', 'Karachi, Pakistan');
    await page.fill('#cc_num', '4111111111111111');
    await page.selectOption('#cc_type', 'VISA');
    await page.selectOption('#cc_exp_month', '12');
    await page.selectOption('#cc_exp_year', '2026');
    await page.fill('#cc_cvv', '123');
    await page.click('#book_now');
    
    const orderInput = page.locator('#order_no');
    await expect(orderInput).toBeVisible({ timeout: 15000 });
    await expect(orderInput).not.toBeEmpty();
  });

  test('User Logout Flow', async ({ page }) => {
    await page.getByRole('link', { name: 'Logout' }).click();
    await expect(page.locator('.reg_success')).toContainText('successfully logged out');
  });
});
