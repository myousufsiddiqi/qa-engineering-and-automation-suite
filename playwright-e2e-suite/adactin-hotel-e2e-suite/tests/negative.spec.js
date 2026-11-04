const { test, expect } = require('@playwright/test');
require('dotenv').config();

test.describe('Adactin Hotel E2E - Negative & Validation Flows', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://adactinhotelapp.com/', { waitUntil: 'domcontentloaded' });
  });

  test('Invalid Credentials Trap', async ({ page }) => {
    await page.fill('#username', 'invalid_user_999');
    await page.fill('#password', 'wrong_password');
    await page.click('#login');
    await expect(page.locator('.auth_error')).toContainText('Invalid Login details');
  });

  test('Empty Login State', async ({ page }) => {
    await page.click('#login');
    await expect(page.locator('#username_span')).toContainText('Enter Username');
  });

  test('Booking Form Validation (Missing Details)', async ({ page }) => {
    await page.fill('#username', process.env.ADACTIN_USER);
    await page.fill('#password', process.env.ADACTIN_PASS);
    await page.click('#login');
    
    await page.selectOption('#location', 'Sydney');
    await page.click('#Submit');
    
    // Robust dynamic locator targeting the first available hotel radio button
    await page.locator('input[type="radio"]').first().click();
    await page.click('#continue');
    
    await page.click('#book_now');
    
    await expect(page.locator('#first_name_span')).toContainText('Please Enter your First Name');
    await expect(page.locator('#last_name_span')).toContainText('Please Enter you Last Name');
  });
});
