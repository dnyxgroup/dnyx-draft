import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.locator('.cm-content').waitFor();
  await page.keyboard.press('Escape');
});
test('preserves math and restores an independent workspace copy', async ({ page }) => {
  const editor = page.locator('.cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('# Example\n\n## Nested\n\n$x^2+y^2$\n\nTerm\n: Meaning');
  await expect(page.locator('.katex .msupsub')).toHaveCount(2);
  await expect(page.locator('dd')).toHaveText('Meaning');
  await page.locator('summary').filter({ hasText: 'Outline' }).first().click();
  await expect(page.getByText('Copy contents')).toBeVisible();
  const open = page.getByText('Export', { exact: true }).first();
  await open.click();
  const download = page.waitForEvent('download');
  await page.getByText('Export ZIP', { exact: true }).click();
  const file = await (await download).path();
  await open.click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('input[accept=".zip"]').setInputFiles(file);
  await expect(page.locator('aside').getByText(/Restored 20/)).toBeAttached();
  await page.keyboard.press('Escape');
  await page.goto('/fr');
  await expect(page.getByText('Exporter', { exact: true }).first()).toBeVisible();
  await expect(editor).toContainText('Example');
});
test('synchronizes guest edits and revokes the invitation', async ({ page, browser }) => {
  const open = page.getByText('Live Share', { exact: true }).first();
  await open.click();
  await page.getByText('Start Live Share', { exact: true }).click();
  const url = await page.locator('input[readonly]').first().inputValue();
  const guest = await browser.newPage();
  try {
    await guest.goto(url);
    await page.keyboard.press('Escape');
    await guest.locator('textarea').fill('# Guest revision');
    await guest.getByText('Publish edits').click();
    await expect(page.locator('.cm-content')).toContainText('Guest revision', { timeout: 10000 });
    await open.click();
    await page.getByText('Stop Live Share').click();
    await expect(guest.getByText('Room closed or unavailable')).toBeVisible({ timeout: 8000 });
  } finally {
    await guest.close();
  }
});
