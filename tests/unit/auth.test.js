import { describe, expect, it, vi } from 'vitest';
import {
  createUserProfile,
  detectDefaultRegion,
  getAuthType,
  normalizeAccount,
  validateEmail,
  validatePhone
} from '../../src/utils/auth';

describe('auth utilities', () => {
  it('defaults mainland users to phone auth', () => {
    expect(detectDefaultRegion({ timeZone: 'Asia/Shanghai', languages: ['zh-CN'] })).toBe('mainland');
    expect(getAuthType('mainland')).toBe('phone');
  });

  it('defaults overseas users to email auth', () => {
    expect(detectDefaultRegion({ timeZone: 'America/Los_Angeles', languages: ['en-US'] })).toBe('overseas');
    expect(getAuthType('overseas')).toBe('email');
  });

  it('validates mainland phone and email formats', () => {
    expect(validatePhone('+86', '13800138000')).toBe('');
    expect(validatePhone('+86', '123')).toContain('11 位');
    expect(validateEmail('student@example.com')).toBe('');
    expect(validateEmail('bad-email')).toContain('邮箱');
  });

  it('normalizes phone and email accounts', () => {
    expect(normalizeAccount({ authType: 'phone', phonePrefix: '+86', phoneNum: '13800138000' })).toBe('+86-13800138000');
    expect(normalizeAccount({ authType: 'email', email: 'Student@Example.COM ' })).toBe('student@example.com');
  });

  it('creates a student user profile', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-20T00:00:00+08:00'));
    const profile = createUserProfile({
      account: 'student@example.com',
      authType: 'email',
      accountRegion: 'overseas',
      nickname: '小林',
      grade: '初二'
    });

    expect(profile).toMatchObject({
      account: 'student@example.com',
      type: 'email',
      accountRegionName: '海外',
      nickname: '小林',
      grade: '初二',
      role: 'student'
    });
    vi.useRealTimers();
  });
});
