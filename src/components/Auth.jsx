import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Globe,
  LogIn,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  User,
  UserPlus
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import {
  createUserProfile,
  detectDefaultRegion,
  getAuthType,
  normalizeAccount,
  REGION_PRESETS,
  validateEmail,
  validatePhone
} from '../utils/auth';

export default function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [accountRegion, setAccountRegion] = useState('mainland');
  const [authType, setAuthType] = useState('phone');
  const [phonePrefix, setPhonePrefix] = useState('+86');
  const [phoneNum, setPhoneNum] = useState('');
  const [email, setEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState('高一');
  const [errorMessage, setErrorMessage] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const detectedRegion = detectDefaultRegion({
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
        languages: navigator.languages || []
      });
      setAuthType(detectedRegion === 'mainland' ? 'phone' : 'email');
      setAccountRegion(detectedRegion);
    } catch (error) {
      setAuthType('phone');
      setAccountRegion('mainland');
    }
  }, []);

  useEffect(() => {
    if (authType === 'phone') {
      setAccountRegion(phonePrefix === '+86' ? 'mainland' : 'overseas');
    } else {
      const domesticDomains = ['qq.com', '163.com', '126.com', 'sina.com', 'aliyun.com', 'sohu.com'];
      const emailDomain = email.trim().toLowerCase().split('@')[1] || '';
      const isCnDomain = emailDomain.endsWith('.cn');
      const isDomestic = domesticDomains.some(d => emailDomain.includes(d)) || isCnDomain;
      setAccountRegion(isDomestic ? 'mainland' : 'overseas');
    }
  }, [authType, phonePrefix, email]);

  const account = normalizeAccount({ authType, phonePrefix, phoneNum, email });

  const switchAuthType = (type) => {
    setAuthType(type);
    setVerifyCode('');
    setCodeSent(false);
    setErrorMessage('');
  };

  const validateAccount = () => {
    setErrorMessage('');

    if (authType === 'phone') {
      const phoneError = validatePhone(phonePrefix, phoneNum);
      if (phoneError) {
        setErrorMessage(phoneError);
        return false;
      }
    }

    if (authType === 'email') {
      const emailError = validateEmail(email);
      if (emailError) {
        setErrorMessage(emailError);
        return false;
      }
    }

    return true;
  };

  const validateForm = () => {
    if (!validateAccount()) return false;

    if (!verifyCode.trim()) {
      setErrorMessage('请输入验证码');
      return false;
    }
    if (verifyCode.trim().length < 4) {
      setErrorMessage('验证码至少需要 4 位');
      return false;
    }

    if (!isLogin && !nickname.trim()) {
      setErrorMessage('请输入学生昵称');
      return false;
    }

    return true;
  };

  const handleSendCode = async () => {
    if (!validateAccount()) return;
    setIsSendingCode(true);
    setVerifyCode('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: authType,
          target: account
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || '验证码发送失败');
      }

      setCodeSent(true);
      setErrorMessage(
        result.devCode
          ? `开发模式验证码：${result.devCode}。配置真实短信/邮箱服务后将发送到用户设备。`
          : authType === 'phone'
            ? '短信验证码已发送，请查看手机短信。'
            : '邮箱验证码已发送，请查看收件箱或垃圾邮件。'
      );
    } catch (error) {
      setErrorMessage(
        `${error.message || '验证码发送失败'} 请确认已运行 npm run server。`
      );
    } finally {
      setIsSendingCode(false);
    }
  };

  const verifyCodeWithServer = async () => {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: authType,
        target: account,
        code: verifyCode.trim()
      })
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || '验证码校验失败');
    }

    return result;
  };

  const createQuickLoginUser = () => createUserProfile({
    account,
    authType,
    accountRegion,
    grade,
    quickCreated: true
  });

  const handleAuthAction = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await verifyCodeWithServer();
      const users = JSON.parse(localStorage.getItem('app_users') || '[]');

      if (isLogin) {
        let foundUser = users.find(user => user.account === account);
        if (!foundUser) {
          foundUser = createQuickLoginUser();
          users.push(foundUser);
          localStorage.setItem('app_users', JSON.stringify(users));
        }

        localStorage.setItem('current_user', JSON.stringify(foundUser));
        onLoginSuccess(foundUser);
        return;
      }

      const exists = users.some(user => user.account === account);
      if (exists) {
        setErrorMessage('此账号已注册，请直接登录');
        return;
      }

      const newUser = createUserProfile({
        account,
        authType,
        accountRegion,
        nickname: nickname.trim(),
        grade
      });

      const nextUsers = [...users, newUser];
      localStorage.setItem('app_users', JSON.stringify(nextUsers));
      localStorage.setItem('current_user', JSON.stringify(newUser));
      onLoginSuccess(newUser);
    } catch (error) {
      setErrorMessage(
        `${error.message || '验证码校验失败'} 请确认已运行 npm run server。`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-viewport">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-icon">
            <ShieldCheck size={28} />
          </div>
          <h1 className="auth-title">错题帮</h1>
          <p className="auth-subtitle">{REGION_PRESETS[accountRegion].helper}</p>
        </div>

        <div className="auth-mode-toggle">
          <button
            type="button"
            className={`auth-mode-btn ${isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(true); setErrorMessage(''); }}
          >
            验证码登录
          </button>
          <button
            type="button"
            className={`auth-mode-btn ${!isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(false); setErrorMessage(''); }}
          >
            新账号注册
          </button>
        </div>

        <form onSubmit={handleAuthAction} className="flex flex-col gap-4">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${authType === 'phone' ? 'active' : ''}`}
              onClick={() => switchAuthType('phone')}
            >
              <Phone size={14} />
              手机号登录
            </button>
            <button
              type="button"
              className={`auth-tab ${authType === 'email' ? 'active' : ''}`}
              onClick={() => switchAuthType('email')}
            >
              <Mail size={14} />
              邮箱登录
            </button>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-lg text-xs bg-indigo-950/20 border border-indigo-500/30 text-indigo-200">
              {errorMessage}
            </div>
          )}

          {authType === 'phone' ? (
            <div className="form-group">
              <label className="form-label">手机号码</label>
              <div className="phone-input-group">
                <select
                  className="phone-prefix"
                  value={phonePrefix}
                  onChange={(event) => setPhonePrefix(event.target.value)}
                >
                  <option value="+86">+86 (中国)</option>
                  <option value="+1">+1 (美国/加拿大)</option>
                  <option value="+44">+44 (英国)</option>
                  <option value="+852">+852 (中国香港)</option>
                  <option value="+886">+886 (中国台湾)</option>
                  <option value="+853">+853 (中国澳门)</option>
                  <option value="+81">+81 (日本)</option>
                  <option value="+65">+65 (新加坡)</option>
                  <option value="+61">+61 (澳大利亚)</option>
                </select>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    type="tel"
                    placeholder={phonePrefix === '+86' ? '请输入 11 位手机号' : '请输入境外手机号'}
                    value={phoneNum}
                    onChange={(event) => setPhoneNum(event.target.value.replace(/\D/g, ''))}
                    style={{ paddingLeft: '36px' }}
                  />
                  <Phone size={14} className="text-slate-500" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">电子邮箱</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  placeholder="请输入您的邮箱地址，支持 QQ、163、Gmail 等国内海外邮箱"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  style={{ paddingLeft: '36px' }}
                />
                <Mail size={14} className="text-slate-500" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">验证码</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder={codeSent ? '请输入收到的验证码' : '请先获取验证码'}
                value={verifyCode}
                onChange={(event) => setVerifyCode(event.target.value)}
                style={{ paddingLeft: '36px', paddingRight: '96px' }}
              />
              <ShieldCheck size={14} className="text-slate-500" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <button
                type="button"
                onClick={handleSendCode}
                className="send-code-btn"
                disabled={isSendingCode}
              >
                <Send size={13} />
                {isSendingCode ? '发送中' : '获取'}
              </button>
            </div>
          </div>

          {!isLogin && (
            <>
              <div className="form-group">
                <label className="form-label">学生昵称</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="请输入学生昵称"
                    value={nickname}
                    onChange={(event) => setNickname(event.target.value)}
                    maxLength={12}
                    style={{ paddingLeft: '36px' }}
                  />
                  <User size={14} className="text-slate-500" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">当前学段年级</label>
                <div style={{ position: 'relative' }}>
                  <select
                    value={grade}
                    onChange={(event) => setGrade(event.target.value)}
                    style={{ paddingLeft: '36px' }}
                  >
                    <optgroup label="小学">
                      <option value="小学一年级">小学一年级</option>
                      <option value="小学二年级">小学二年级</option>
                      <option value="小学三年级">小学三年级</option>
                      <option value="小学四年级">小学四年级</option>
                      <option value="小学五年级">小学五年级</option>
                      <option value="小学六年级">小学六年级</option>
                    </optgroup>
                    <optgroup label="初中">
                      <option value="初一">初一</option>
                      <option value="初二">初二</option>
                      <option value="初三">初三</option>
                    </optgroup>
                    <optgroup label="高中">
                      <option value="高一">高一</option>
                      <option value="高二">高二</option>
                      <option value="高三">高三</option>
                    </optgroup>
                  </select>
                  <GraduationCap size={14} className="text-slate-500" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn w-full mt-2" style={{ padding: '12px' }} disabled={isSubmitting}>
            {isLogin ? (
              <>
                <LogIn size={16} />
                <span>{isSubmitting ? '校验中...' : '验证码快捷登录'}</span>
              </>
            ) : (
              <>
                <UserPlus size={16} />
                <span>{isSubmitting ? '校验中...' : '创建账号并登录'}</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? (
            <>
              还没有账号？
              <span className="auth-footer-link" onClick={() => { setIsLogin(false); setErrorMessage(''); }}>
                立即注册
              </span>
            </>
          ) : (
            <>
              已有账号？
              <span className="auth-footer-link" onClick={() => { setIsLogin(true); setErrorMessage(''); }}>
                返回登录
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
