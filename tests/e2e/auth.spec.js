import { expect, test } from '@playwright/test';

test('mainland phone quick login creates a usable session', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3000);
  await expect(page.getByRole('button', { name: '验证码登录' })).toBeVisible();

  await page.getByRole('button', { name: /手机号登录/ }).click();
  await page.getByPlaceholder('请输入 11 位手机号').fill('13800138000');
  await page.getByRole('button', { name: /获取/ }).click();

  const message = page.locator('.bg-indigo-950\\/20');
  await expect(message).toContainText('开发模式验证码');
  const code = (await message.textContent()).match(/\d{6}/)?.[0];
  expect(code).toBeTruthy();

  await page.getByPlaceholder('请输入收到的验证码').fill(code);
  await page.getByRole('button', { name: /验证码快捷登录/ }).click();

  await expect(page.getByText(/智能学习概览/)).toBeVisible();
  await expect(page.getByRole('button', { name: '拍照添加错题' })).toBeVisible();
});

test('overseas email login path accepts emailed verification code', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3000);

  await page.getByRole('button', { name: /邮箱登录/ }).click();
  await page.getByPlaceholder(/请输入您的邮箱地址/).fill('student@example.com');
  await page.getByRole('button', { name: /获取/ }).click();

  const message = page.locator('.bg-indigo-950\\/20');
  await expect(message).toContainText('开发模式验证码');
  const code = (await message.textContent()).match(/\d{6}/)?.[0];
  expect(code).toBeTruthy();

  await page.getByPlaceholder('请输入收到的验证码').fill(code);
  await page.getByRole('button', { name: /验证码快捷登录/ }).click();

  await expect(page.getByText(/智能学习概览/)).toBeVisible();
});

test('mainland users can also login with email verification code', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3000);

  await page.getByRole('button', { name: /邮箱登录/ }).click();
  await page.getByPlaceholder(/请输入您的邮箱地址/).fill('china-student@example.cn');
  await page.getByRole('button', { name: /获取/ }).click();

  const message = page.locator('.bg-indigo-950\\/20');
  await expect(message).toContainText('开发模式验证码');
  const code = (await message.textContent()).match(/\d{6}/)?.[0];
  expect(code).toBeTruthy();

  await page.getByPlaceholder('请输入收到的验证码').fill(code);
  await page.getByRole('button', { name: /验证码快捷登录/ }).click();

  await expect(page.getByText(/智能学习概览/)).toBeVisible();
});
