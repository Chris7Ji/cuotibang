import React, { useState, useEffect } from 'react';
import { Save, Key, Globe, BookOpen, Layers, CheckCircle2, AlertTriangle, Eye, EyeOff, LogOut, Smartphone, Mail } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

export default function Settings({ settings, onSaveSettings, currentUser, onLogout }) {
  const [provider, setProvider] = useState(settings.provider || 'deepseek');
  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl || '');
  const [model, setModel] = useState(settings.model || '');
  const [grade, setGrade] = useState(settings.grade || '高一');
  const [syllabus, setSyllabus] = useState(settings.syllabus || '北京大纲');
  const [showKey, setShowKey] = useState(false);
  
  const [testStatus, setTestStatus] = useState('idle'); // idle, testing, success, error
  const [testMessage, setTestMessage] = useState('');

  // Sync state if currentUser changes
  useEffect(() => {
    if (currentUser && currentUser.grade) {
      setGrade(currentUser.grade);
    }
  }, [currentUser]);

  // Handle provider preset switches
  useEffect(() => {
    if (provider === 'deepseek') {
      setBaseUrl('https://api.deepseek.com/v1');
      setModel('deepseek-v4-flash');
    } else if (provider === 'openai') {
      setBaseUrl('https://api.openai.com/v1');
      setModel('gpt-4o-mini');
    } else if (provider === 'gemini') {
      setBaseUrl('https://generativelanguage.googleapis.com/v1beta/openai');
      setModel('gemini-2.5-flash');
    } else if (provider === 'qwen') {
      setBaseUrl('https://dashscope.aliyuncs.com/compatible-mode/v1');
      setModel('qwen-vl-plus');
    }
  }, [provider]);

  const handleSave = () => {
    onSaveSettings({
      provider,
      apiKey,
      baseUrl,
      model,
      grade,
      syllabus
    });
    alert('配置已成功保存！');
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestMessage('正在连接代理服务器及大模型...');
    
    try {
      // Connect to server health API
      const res = await fetch(`${API_BASE_URL}/api/health`);
      if (!res.ok) throw new Error('无法连接到本地 Express 代理服务器。请确保执行了 npm run server。');
      
      // Attempt a very simple validation call or check fields
      if (!apiKey) {
        setTestStatus('warning');
        setTestMessage('代理服务已就绪，但尚未输入大模型的 API Key。');
        return;
      }
      
      setTestStatus('success');
      setTestMessage('连接成功！代理服务已就绪。可以使用 OCR 和巩固练习功能。');
    } catch (err) {
      setTestStatus('error');
      setTestMessage(err.message || '连接失败，请检查 Node.js 后端代理服务是否运行。');
    }
  };

  return (
    <div className="slide-in flex flex-col gap-4 selectable-text">
      {currentUser && (
        <div className="user-profile-card">
          <div className="profile-avatar-container">
            <div className="profile-avatar">
              {currentUser.nickname ? currentUser.nickname.charAt(0) : 'U'}
            </div>
          </div>
          <div className="profile-info">
            <div className="profile-name">
              <span>{currentUser.nickname}</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 font-semibold">
                {currentUser.grade || '未选年级'}
              </span>
            </div>
            <div className="profile-account">
              {currentUser.type === 'phone' ? <Smartphone size={12} /> : <Mail size={12} />}
              <span>{currentUser.account}</span>
            </div>
            <div className="profile-meta">
              {currentUser.accountRegionName || '默认地区'} · {currentUser.type === 'phone' ? '手机验证码' : '邮箱验证码'} · 注册时间: {currentUser.regDate || '未知'}
            </div>
          </div>
          <button 
            type="button" 
            className="logout-btn-glass"
            onClick={() => {
              if (window.confirm('您确定要退出当前登录的账号吗？')) {
                onLogout();
              }
            }}
          >
            <LogOut size={13} />
            <span>退出</span>
          </button>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Layers className="text-indigo-400" size={20} />
            <span>学业年级与大纲选择</span>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">当前学段年级</label>
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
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
        </div>

        <div className="form-group">
          <label className="form-label">教学大纲及课标版本</label>
          <select value={syllabus} onChange={(e) => setSyllabus(e.target.value)}>
            <option value="北京大纲">北京大纲 (最新课改版)</option>
            <option value="上海大纲">上海大纲 (沪教版)</option>
            <option value="广东大纲">广东大纲 (人教/粤教版)</option>
            <option value="深圳大纲">深圳大纲 (深圳地方课标)</option>
            <option value="全国大纲">全国大纲 (人教课标版)</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Key className="text-indigo-400" size={20} />
            <span>AI 大模型接口配置</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">模型服务提供商</label>
          <div className="provider-grid">
            <div 
              className={`provider-card ${provider === 'deepseek' ? 'active' : ''}`}
              onClick={() => setProvider('deepseek')}
            >
              DeepSeek (纯文本)
            </div>
            <div 
              className={`provider-card ${provider === 'gemini' ? 'active' : ''}`}
              onClick={() => setProvider('gemini')}
            >
              Google Gemini (多模态)
            </div>
            <div 
              className={`provider-card ${provider === 'qwen' ? 'active' : ''}`}
              onClick={() => setProvider('qwen')}
            >
              通义千问 Qwen (多模态)
            </div>
            <div 
              className={`provider-card ${provider === 'openai' ? 'active' : ''}`}
              onClick={() => setProvider('openai')}
            >
              OpenAI (多模态)
            </div>
            <div 
              className={`provider-card ${provider === 'custom' ? 'active' : ''}`}
              onClick={() => setProvider('custom')}
            >
              自定义接口
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">API 代理端点 (Base URL)</label>
          <input 
            type="text" 
            value={baseUrl} 
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="例如 https://api.deepseek.com/v1" 
          />
        </div>

        <div className="form-group">
          <label className="form-label">模型名称 (Model Name)</label>
          <input 
            type="text" 
            value={model} 
            onChange={(e) => setModel(e.target.value)}
            placeholder="例如 deepseek-v4-flash" 
          />
          {provider === 'qwen' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
              <button 
                type="button" 
                onClick={() => setModel('qwen-vl-plus')}
                style={{
                  fontSize: '11px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: model === 'qwen-vl-plus' ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                  color: model === 'qwen-vl-plus' ? '#fff' : '#cbd5e1',
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                ⚡ qwen-vl-plus (极速推荐)
              </button>
              <button 
                type="button" 
                onClick={() => setModel('qwen-vl-max')}
                style={{
                  fontSize: '11px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: model === 'qwen-vl-max' ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                  color: model === 'qwen-vl-max' ? '#fff' : '#cbd5e1',
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🎯 qwen-vl-max (高精分析)
              </button>
              <button 
                type="button" 
                onClick={() => setModel('qwen2.5-vl-7b-instruct')}
                style={{
                  fontSize: '11px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: model === 'qwen2.5-vl-7b-instruct' ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                  color: model === 'qwen2.5-vl-7b-instruct' ? '#fff' : '#cbd5e1',
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🚀 qwen2.5-vl-7b (最新轻量)
              </button>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">API 密钥 (API Key)</label>
          <div style={{ position: 'relative' }}>
            <input 
              type={showKey ? "text" : "password"} 
              value={apiKey} 
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
              style={{ paddingRight: '40px' }}
            />
            <button 
              type="button"
              onClick={() => setShowKey(!showKey)}
              style={{
                position: 'absolute',
                right: '4px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                padding: '8px',
                boxShadow: 'none',
                color: 'var(--text-secondary)'
              }}
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <button className="btn" onClick={handleSave}>
            <Save size={18} />
            保存配置
          </button>
          
          <button className="btn btn-secondary" onClick={handleTestConnection}>
            <Globe size={18} />
            测试代理服务连接
          </button>
        </div>

        {testStatus !== 'idle' && (
          <div 
            className="mt-3 p-3 rounded-lg border text-xs" 
            style={{
              background: 
                testStatus === 'testing' ? 'rgba(255,255,255,0.03)' :
                testStatus === 'success' ? 'var(--color-success-bg)' :
                testStatus === 'warning' ? 'var(--color-warning-bg)' :
                'var(--color-error-bg)',
              borderColor: 
                testStatus === 'testing' ? 'var(--border-glass)' :
                testStatus === 'success' ? 'var(--color-success)' :
                testStatus === 'warning' ? 'var(--color-warning)' :
                'var(--color-error)',
              color: 
                testStatus === 'testing' ? 'var(--text-secondary)' :
                testStatus === 'success' ? 'var(--color-success)' :
                testStatus === 'warning' ? 'var(--color-warning)' :
                'var(--color-error)'
            }}
          >
            <div className="flex items-center gap-2 font-bold mb-1">
              {testStatus === 'success' && <CheckCircle2 size={14} />}
              {testStatus === 'warning' && <AlertTriangle size={14} />}
              {testStatus === 'error' && <AlertTriangle size={14} />}
              <span>
                {testStatus === 'testing' && '连接测试中...'}
                {testStatus === 'success' && '测试成功'}
                {testStatus === 'warning' && '代理正常/缺少Key'}
                {testStatus === 'error' && '测试失败'}
              </span>
            </div>
            <p className="leading-normal">{testMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}
