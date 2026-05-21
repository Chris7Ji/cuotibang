import { expect, test } from '@playwright/test';

async function quickLogin(page) {
  await page.goto('/');
  await page.waitForTimeout(3000);
  await page.getByRole('button', { name: /手机号登录/ }).click();
  await page.getByPlaceholder('请输入 11 位手机号').fill('13900139000');
  await page.getByRole('button', { name: /获取/ }).click();
  const message = page.locator('.bg-indigo-950\\/20');
  await expect(message).toContainText('开发模式验证码');
  const code = (await message.textContent()).match(/\d{6}/)?.[0];
  await page.getByPlaceholder('请输入收到的验证码').fill(code);
  await page.getByRole('button', { name: /验证码快捷登录/ }).click();
  await expect(page.getByText(/智能学习概览/)).toBeVisible();
}

test('wrong-question archive and practice workflow works offline', async ({ page }) => {
  await quickLogin(page);

  await page.getByText('拍照录入').click();
  await expect(page.getByText('智能拍照提取错题')).toBeVisible();

  await page.getByText('高中数学：二次函数极值').click();
  await expect(page.getByText('AI 智能分析')).toBeEnabled();
  await page.getByRole('button', { name: /AI 智能分析/ }).click();

  await expect(page.getByText('AI 识别与分类确认')).toBeVisible({ timeout: 6000 });
  await expect(page.getByText('二次函数的性质')).toBeVisible();
  await page.getByRole('button', { name: /确认归档并查看解析/ }).click();

  await expect(page.getByText('AI 错题分析与思路讲解')).toBeVisible();
  await expect(page.getByText('开始“举一反三”巩固练习')).toBeVisible();

  await page.getByRole('button', { name: /开始“举一反三”巩固练习/ }).click();
  await expect(page.getByRole('heading', { name: '正在智能生成巩固练习' })).toBeVisible({ timeout: 6000 });
});
