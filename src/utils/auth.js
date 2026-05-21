export const REGION_PRESETS = {
  mainland: {
    label: '中国大陆',
    defaultAuthType: 'phone',
    helper: '中国大陆用户默认使用手机号验证码注册登录，也支持邮箱验证码登录'
  },
  overseas: {
    label: '海外',
    defaultAuthType: 'email',
    helper: '海外用户默认使用邮箱验证码注册登录'
  }
};

export function detectDefaultRegion({ timeZone = '', languages = [] } = {}) {
  const isChinaTimeZone =
    timeZone.includes('Shanghai') ||
    timeZone.includes('Urumqi') ||
    timeZone.includes('Chongqing') ||
    timeZone.includes('Harbin');
  const hasMainlandLanguage = languages.some((lang) => lang.toLowerCase() === 'zh-cn');
  return isChinaTimeZone || hasMainlandLanguage ? 'mainland' : 'overseas';
}

export function getAuthType(accountRegion) {
  return REGION_PRESETS[accountRegion]?.defaultAuthType || REGION_PRESETS.mainland.defaultAuthType;
}

export function normalizeAccount({ authType, phonePrefix = '+86', phoneNum = '', email = '' }) {
  return authType === 'phone'
    ? `${phonePrefix}-${phoneNum.trim()}`
    : email.trim().toLowerCase();
}

export function validatePhone(phonePrefix, phoneNum) {
  if (!phoneNum.trim()) return '请输入手机号码';
  if (phonePrefix === '+86' && !/^1\d{10}$/.test(phoneNum.trim())) {
    return '请输入正确的中国大陆 11 位手机号码';
  }
  return '';
}

export function validateEmail(email) {
  if (!email.trim()) return '请输入电子邮箱';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return '请输入合法的邮箱地址';
  }
  return '';
}

export function createUserProfile({
  account,
  authType,
  accountRegion,
  nickname,
  grade,
  quickCreated = false
}) {
  return {
    id: Date.now().toString(),
    account,
    contact: account,
    type: authType,
    registerMethod: authType,
    accountRegion,
    accountRegionName: REGION_PRESETS[accountRegion]?.label || REGION_PRESETS.mainland.label,
    nickname: nickname?.trim() || (authType === 'phone' ? '手机用户' : '邮箱用户'),
    grade,
    role: 'student',
    guardianLinked: false,
    regDate: new Date().toISOString().split('T')[0],
    quickCreated
  };
}
