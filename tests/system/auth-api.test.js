import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';

const PORT = 3201;
const BASE_URL = `http://127.0.0.1:${PORT}`;
let server;

async function waitForServer() {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error('server did not start');
}

async function postJson(path, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return {
    status: response.status,
    body: await response.json()
  };
}

beforeAll(async () => {
  server = spawn('node', ['server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(PORT),
      SMTP_HOST: '',
      SMTP_USER: '',
      SMTP_PASS: '',
      ALIYUN_SMS_ACCESS_KEY_ID: '',
      ALIYUN_SMS_ACCESS_KEY_SECRET: '',
      TENCENT_SMS_SECRET_ID: '',
      TENCENT_SMS_SECRET_KEY: '',
      SMS_WEBHOOK_URL: ''
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  await waitForServer();
});

afterAll(() => {
  server?.kill();
});

describe('auth verification API', () => {
  it('sends and verifies an email code', async () => {
    const send = await postJson('/api/auth/send-code', {
      type: 'email',
      target: 'student@example.com'
    });

    expect(send.status).toBe(200);
    expect(send.body.devCode).toMatch(/^\d{6}$/);

    const verify = await postJson('/api/auth/verify-code', {
      type: 'email',
      target: 'student@example.com',
      code: send.body.devCode
    });
    expect(verify).toMatchObject({ status: 200, body: { ok: true } });
  });

  it('rejects an incorrect phone code', async () => {
    const send = await postJson('/api/auth/send-code', {
      type: 'phone',
      target: '+86-13800138000'
    });

    expect(send.status).toBe(200);

    const verify = await postJson('/api/auth/verify-code', {
      type: 'phone',
      target: '+86-13800138000',
      code: '000000'
    });
    expect(verify.status).toBe(400);
    expect(verify.body.error).toContain('不正确');
  });
});
