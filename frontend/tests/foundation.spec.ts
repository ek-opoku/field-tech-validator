import { test, expect, chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

test('responsive shell has honest setup states and no phone overflow', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your field workspace' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('link', { name: 'View project setup' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('phone.png'), fullPage: true });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Project setup', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Project setup', exact: true })).toBeVisible();
  await expect(
    page.getByText('Production project creation is not available yet.', { exact: false }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('note and atomic practice record survive offline reload; backup restores in a new browser context', async ({
  page,
  context,
  browser,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore a practice project' }).click();
  await page
    .getByLabel('Project note', { exact: true })
    .fill('Keep this field note after restart.');
  await page.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(page.getByText('Saved on device', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Device storage', exact: true }).click();
  await page.getByRole('button', { name: 'Save practice record', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Practice record saved locally');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Cached for this browser and address')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Working offline', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await expect(page.getByLabel('Project note', { exact: true })).toHaveValue(
    'Keep this field note after restart.',
  );
  await expect(
    page.locator('.stat').filter({ hasText: 'Saved records' }).locator('strong'),
  ).toHaveText('1');
  await page.getByRole('link', { name: 'Device storage', exact: true }).click();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export project backup' }).click();
  const download = await downloaded;
  const path = info.outputPath('backup.json');
  await download.saveAs(path);
  const backup = JSON.parse(await readFile(path, 'utf8'));
  expect(backup.manifest.counts.observations).toBe(1);
  expect(backup.manifest.pendingOperations).toBe(1);
  await context.setOffline(false);
  const fresh = await browser.newContext();
  try {
    const restored = await fresh.newPage();
    await restored.goto('http://127.0.0.1:4173/storage');
    await restored.getByLabel('Inspect a backup', { exact: true }).setInputFiles(path);
    await expect(restored.getByRole('button', { name: 'Confirm restore' })).toBeEnabled();
    await restored.getByRole('button', { name: 'Confirm restore' }).click();
    await expect(restored.getByRole('status')).toContainText('Backup restored');
    await restored.getByRole('link', { name: 'Overview', exact: true }).click();
    await expect(restored.getByLabel('Project note', { exact: true })).toHaveValue(
      'Keep this field note after restart.',
    );
    await expect(
      restored.locator('.stat').filter({ hasText: 'Waiting for cloud' }).locator('strong'),
    ).toHaveText('1');
  } finally {
    await fresh.close();
  }
});

test('another tab cannot overwrite an unsaved note based on an old revision', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore a practice project' }).click();
  const second = await context.newPage();
  await second.goto('/');
  await second.getByLabel('Project note', { exact: true }).fill('second tab draft');
  await page.getByLabel('Project note', { exact: true }).fill('first tab committed');
  await page.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(page.getByText('Saved on device', { exact: true })).toBeVisible();
  await second.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(second.getByRole('alert')).toContainText('changed in another tab');
  await expect(second.getByLabel('Project note', { exact: true })).toHaveValue('second tab draft');
});

test('storage denial shows recovery guidance instead of a false save', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(indexedDB, 'open', {
      value: () => {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Let’s protect your saved work' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('blocking local storage');
  await expect(page.getByRole('button', { name: 'Reload safely' })).toBeVisible();
});

test('production build does not offer practice project provisioning', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/');
  await expect(page.getByRole('heading', { name: 'Your field workspace' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explore a practice project' })).toHaveCount(0);
  await page.getByRole('link', { name: 'View project setup' }).click();
  await expect(page.getByRole('button', { name: 'Create practice project' })).toHaveCount(0);
});

test('schema changes offer a read-only recovery snapshot containing saved notes', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore a practice project' }).click();
  await page.getByLabel('Project note', { exact: true }).fill('Recover this after schema change');
  await page.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(page.getByText('Saved on device', { exact: true })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('fieldtech-pro', 99);
        request.onsuccess = () => {
          request.result.close();
          resolve();
        };
        request.onerror = () => reject(request.error);
      }),
  );
  await expect(page.getByRole('heading', { name: 'Let’s protect your saved work' })).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export recovery snapshot' }).click();
  const file = info.outputPath('recovery.json');
  await (await downloaded).saveAs(file);
  const snapshot = JSON.parse(await readFile(file, 'utf8'));
  expect(snapshot.databaseVersion).toBe(99);
  expect(snapshot.stores.drafts[0].text).toBe('Recover this after schema change');
});

test('service-worker updates wait for saved work and other tabs to close', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore a practice project' }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const other = await context.newPage();
  await other.goto('/');
  await page.getByLabel('Project note', { exact: true }).fill('Keep my note through update');
  const workerPath = resolve('dist/sw.js');
  const original = await readFile(workerPath, 'utf8');
  try {
    await writeFile(workerPath, `${original}\n// verification update ${crypto.randomUUID()}\n`);
    await page.evaluate(async () => {
      const r = await navigator.serviceWorker.getRegistration();
      await r!.update();
    });
    const update = page.getByRole('button', { name: 'Apply update', exact: true });
    await expect(update).toBeVisible();
    await expect(update).toBeDisabled();
    await page.getByRole('button', { name: 'Save note', exact: true }).click();
    await expect(update).toBeEnabled();
    await update.click();
    await expect(page.getByRole('alert')).toContainText('Close other FieldTech Pro tabs');
    await other.close();
    await update.click();
    await expect(update).toHaveCount(0);
    await expect(page.getByLabel('Project note', { exact: true })).toHaveValue(
      'Keep my note through update',
    );
  } finally {
    await writeFile(workerPath, original);
  }
});

test('committed data survives a full persistent browser restart', async ({ browserName }, info) => {
  test.skip(
    browserName !== 'chromium',
    'One physical-process restart check; all engines cover page reload and recovery.',
  );
  // Keep the Chromium profile path short on Windows (CacheStorage adds long hashed paths).
  const profile = resolve('test-results', `p-${crypto.randomUUID().slice(0, 8)}`);
  let persistent = await chromium.launchPersistentContext(profile, { headless: true });
  let page = await persistent.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await page.getByRole('button', { name: 'Explore a practice project' }).click();
  await page.getByLabel('Project note', { exact: true }).fill('Persist through browser restart');
  await page.getByRole('button', { name: 'Save note', exact: true }).click();
  await expect(page.getByText('Saved on device', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await persistent.close();
  persistent = await chromium.launchPersistentContext(profile, { headless: true, offline: true });
  try {
    page = await persistent.newPage();
    await page.goto('http://127.0.0.1:4173/');
    await expect(page.getByLabel('Project note', { exact: true })).toHaveValue(
      'Persist through browser restart',
    );
  } finally {
    await persistent.close();
  }
});
