import { expect, test } from '@playwright/test';

const credentials = {
  email: 'juan@example.com',
  password: 'pollo',
};

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization',
};

async function mockApi(page: import('@playwright/test').Page) {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (!url.pathname.endsWith('/api/auth/login') && !url.pathname.endsWith('/api/users')) {
      await route.continue();
      return;
    }

    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    if (url.pathname.endsWith('/api/auth/login')) {
      expect(route.request().postDataJSON()).toEqual(credentials);
      await route.fulfill({
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ token: 'playwright-test-token' }),
      });
      return;
    }

    await route.fulfill({
      contentType: 'application/json',
      headers: corsHeaders,
      body: JSON.stringify([]),
    });
  });
}

test.describe('autenticación', () => {
  test('impide enviar el formulario con campos vacíos', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /ingresar/i }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('#email')).toHaveJSProperty('validity.valid', false);
    await expect(page.locator('#password')).toHaveJSProperty('validity.valid', false);
  });

  test('inicia sesión, abre el panel y permite cerrar sesión', async ({ page }) => {
    await mockApi(page);

    await page.goto('/login');
    await page.locator('#email').fill(credentials.email);
    await page.locator('#password').fill(credentials.password);
    await page.getByRole('button', { name: /ingresar/i }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Resumen' })).toBeVisible();
    await expect(page.getByText('Operativa')).toBeVisible();
    await expect(page.getByText('Activa')).toBeVisible();

    await page.getByRole('link', { name: /usuarios/i }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole('heading', { name: 'Usuarios', exact: true })).toBeVisible();
    await expect(page.getByText('0 usuarios registrados')).toBeVisible();

    await page.getByRole('button', { name: /cerrar sesión/i }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('#email')).toBeVisible();
  });
});
