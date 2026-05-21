import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Load .env file manually if exists
if (existsSync('.env')) {
  try {
    const envFile = readFileSync('.env', 'utf-8');
    envFile.split(/\r?\n/).forEach(line => {
      if (line.trim().startsWith('#') || !line.trim()) return;
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2].trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    });
  } catch (err) {
    console.error('Failed to parse .env file:', err);
  }
}


const app = express();
const PORT = process.env.PORT || 3001;
const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, 'dist');
const verificationCodes = new Map();
const CODE_TTL_MS = 5 * 60 * 1000;

// Enable CORS for frontend Vite dev server (usually runs on port 5173)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.url} - IP: ${req.ip} - Origin: ${req.headers.origin}`);
  next();
});

app.use(express.json({ limit: '20mb' })); // Support larger base64 images for OCR

function normalizeAccount(type, target) {
  return `${type}:${String(target || '').trim().toLowerCase()}`;
}

function createVerificationCode() {
  return crypto.randomInt(100000, 999999).toString();
}

function saveVerificationCode(type, target, code) {
  const key = normalizeAccount(type, target);
  verificationCodes.set(key, {
    code,
    expiresAt: Date.now() + CODE_TTL_MS,
    attempts: 0
  });
}

async function sendSmsVerificationCode(phone, code) {
  if (process.env.AUTH_CODE_DEV_MODE === 'true' || process.env.NODE_ENV === 'test') {
    console.log(`[DEV SMS CODE] ${phone}: ${code}`);
    return { channel: 'sms', mode: 'dev_console' };
  }

  // 1. Aliyun SMS Integration
  if (process.env.ALIYUN_SMS_ACCESS_KEY_ID && process.env.ALIYUN_SMS_ACCESS_KEY_SECRET) {
    try {
      const DysmsapiModule = await import('@alicloud/dysmsapi20170525');
      const OpenApiModule = await import('@alicloud/openapi-client');
      
      const Dysmsapi = DysmsapiModule.default;
      const OpenApi = OpenApiModule.default;

      const config = new OpenApi.Config({
        accessKeyId: process.env.ALIYUN_SMS_ACCESS_KEY_ID,
        accessKeySecret: process.env.ALIYUN_SMS_ACCESS_KEY_SECRET,
        endpoint: process.env.ALIYUN_SMS_ENDPOINT || 'dysmsapi.aliyuncs.com'
      });
      
      const client = new Dysmsapi(config);
      const sendSmsRequest = new DysmsapiModule.SendSmsRequest({
        phoneNumbers: phone,
        signName: process.env.ALIYUN_SMS_SIGN_NAME,
        templateCode: process.env.ALIYUN_SMS_TEMPLATE_CODE,
        templateParam: JSON.stringify({ code })
      });
      
      const response = await client.sendSms(sendSmsRequest);
      if (response.body.code !== 'OK') {
        throw new Error(`阿里云短信服务返回错误: ${response.body.message}`);
      }
      return { channel: 'sms', mode: 'aliyun' };
    } catch (err) {
      console.error('Aliyun SMS sending error:', err);
      throw err;
    }
  }

  // 2. Tencent Cloud SMS Integration
  if (process.env.TENCENT_SMS_SECRET_ID && process.env.TENCENT_SMS_SECRET_KEY) {
    try {
      const tencentcloud = await import('tencentcloud-sdk-nodejs');
      const SmsClient = tencentcloud.sms.v20210111.Client;
      
      const client = new SmsClient({
        credential: {
          secretId: process.env.TENCENT_SMS_SECRET_ID,
          secretKey: process.env.TENCENT_SMS_SECRET_KEY,
        },
        region: process.env.TENCENT_SMS_REGION || 'ap-guangzhou',
        profile: {
          signMethod: 'HmacSHA256',
          httpProfile: {
            reqMethod: 'POST',
            reqTimeout: 30,
          },
        },
      });
      
      const params = {
        SmsSdkAppId: process.env.TENCENT_SMS_APP_ID,
        SignName: process.env.TENCENT_SMS_SIGN_NAME,
        TemplateId: process.env.TENCENT_SMS_TEMPLATE_ID,
        TemplateParamSet: [code],
        PhoneNumberSet: [phone],
      };
      
      const response = await client.SendSms(params);
      const status = response.SendStatusSet[0];
      if (status.Code !== 'Ok') {
        throw new Error(`腾讯云短信服务返回错误: ${status.Message}`);
      }
      return { channel: 'sms', mode: 'tencent' };
    } catch (err) {
      console.error('Tencent SMS sending error:', err);
      throw err;
    }
  }

  // 3. Webhook SMS Gateway fallback
  if (process.env.SMS_WEBHOOK_URL) {
    const response = await fetch(process.env.SMS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        code,
        scene: 'ai_wrong_question_login'
      })
    });

    if (!response.ok) {
      throw new Error(`短信 Webhook 服务返回错误: ${response.status}`);
    }
    return { channel: 'sms', mode: 'webhook' };
  }

  // 4. Console log fallback
  console.log(`[DEV SMS CODE] ${phone}: ${code}`);
  return { channel: 'sms', mode: 'dev_console' };
}

async function sendEmailVerificationCode(email, code) {
  if (process.env.AUTH_CODE_DEV_MODE === 'true' || process.env.NODE_ENV === 'test') {
    console.log(`[DEV EMAIL CODE] ${email}: ${code}`);
    return { channel: 'email', mode: 'dev_console' };
  }

  const hasSmtpConfig = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (hasSmtpConfig) {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.default.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE !== 'false',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: 'AI错题帮登录验证码',
      text: `您的 AI错题帮 登录验证码是：${code}。验证码 5 分钟内有效，请勿转发给他人。`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;color:#172033">
          <h2>AI错题帮登录验证码</h2>
          <p>您的验证码是：</p>
          <p style="font-size:28px;font-weight:800;letter-spacing:4px;color:#2f80ed">${code}</p>
          <p>验证码 5 分钟内有效，请勿转发给他人。</p>
        </div>
      `
    });

    return { channel: 'email', mode: 'smtp' };
  }

  console.log(`[DEV EMAIL CODE] ${email}: ${code}`);
  return { channel: 'email', mode: 'dev_console' };
}

app.post('/api/auth/send-code', async (req, res) => {
  const { type, target } = req.body;
  const normalizedTarget = String(target || '').trim();

  if (!['phone', 'email'].includes(type)) {
    return res.status(400).json({ error: '验证码类型必须是 phone 或 email。' });
  }

  if (!normalizedTarget) {
    return res.status(400).json({ error: '请填写手机号或邮箱。' });
  }

  if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedTarget)) {
    return res.status(400).json({ error: '邮箱格式不正确。' });
  }

  if (type === 'phone' && !/^\+\d{1,4}-?\d{6,15}$/.test(normalizedTarget)) {
    return res.status(400).json({ error: '手机号格式不正确，请包含国家/地区区号。' });
  }

  const code = createVerificationCode();
  saveVerificationCode(type, normalizedTarget, code);

  try {
    const delivery = type === 'phone'
      ? await sendSmsVerificationCode(normalizedTarget, code)
      : await sendEmailVerificationCode(normalizedTarget, code);

    const response = {
      ok: true,
      channel: delivery.channel,
      mode: delivery.mode,
      expiresInSeconds: CODE_TTL_MS / 1000
    };

    if (delivery.mode === 'dev_console') {
      response.devCode = code;
      response.notice = '开发模式未配置真实发送服务，验证码已打印在 npm run server 控制台。';
    }

    res.json(response);
  } catch (error) {
    console.error('Error sending verification code:', error);
    res.status(500).json({ error: error.message || '验证码发送失败。' });
  }
});

app.post('/api/auth/verify-code', (req, res) => {
  const { type, target, code } = req.body;
  const normalizedTarget = String(target || '').trim();
  const key = normalizeAccount(type, normalizedTarget);
  const record = verificationCodes.get(key);

  if (!record) {
    return res.status(400).json({ error: '请先获取验证码。' });
  }

  if (Date.now() > record.expiresAt) {
    verificationCodes.delete(key);
    return res.status(400).json({ error: '验证码已过期，请重新获取。' });
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    verificationCodes.delete(key);
    return res.status(400).json({ error: '验证码错误次数过多，请重新获取。' });
  }

  if (String(code || '').trim() !== record.code) {
    return res.status(400).json({ error: '验证码不正确。' });
  }

  verificationCodes.delete(key);
  res.json({ ok: true });
});

// Helper function to repair invalid backslashes and escape control characters in JSON string (common with LaTeX math formulas and literal newlines)
function repairJsonBackslashes(str) {
  let result = '';
  let inString = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    
    if (inString) {
      if (char === '\\') {
        const next = str[i + 1];
        if (next === '"' || next === '\\' || next === '/' || next === 'b' || next === 'f' || next === 'n' || next === 'r' || next === 't') {
          result += '\\' + next;
          i++; // skip next char
        } else if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(str.substring(i + 2, i + 6))) {
          result += str.substring(i, i + 6);
          i += 5; // skip uXXXX
        } else {
          result += '\\\\';
        }
      } else if (char === '"') {
        inString = false;
        result += char;
      } else if (char.charCodeAt(0) < 32) {
        if (char === '\n') result += '\\n';
        else if (char === '\r') result += '\\r';
        else if (char === '\t') result += '\\t';
        else if (char === '\b') result += '\\b';
        else if (char === '\f') result += '\\f';
        else {
          const hex = char.charCodeAt(0).toString(16).padStart(4, '0');
          result += '\\u' + hex;
        }
      } else {
        result += char;
      }
    } else {
      if (char === '"') {
        inString = true;
      }
      result += char;
    }
  }
  return result;
}

// Helper function to build headers and URL for the LLM
function getLLMConnection(config) {
  const provider = config.provider || 'deepseek';
  const apiKey = config.apiKey || '';
  
  let baseUrl = config.baseUrl || '';
  let model = config.model || '';

  if (provider === 'deepseek') {
    baseUrl = baseUrl || 'https://api.deepseek.com/v1';
    model = model || 'deepseek-v4-flash';
  } else if (provider === 'openai') {
    baseUrl = baseUrl || 'https://api.openai.com/v1';
    model = model || 'gpt-4o-mini';
  } else if (provider === 'gemini') {
    baseUrl = baseUrl || 'https://generativelanguage.googleapis.com/v1beta/openai';
    model = model || 'gemini-2.5-flash';
  } else if (provider === 'qwen') {
    baseUrl = baseUrl || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
    model = model || 'qwen-vl-plus';
  } else {
    // Custom endpoint configuration
    baseUrl = baseUrl || 'https://api.deepseek.com/v1';
    model = model || 'deepseek-v4-flash';
  }

  // Ensure trailing slash is removed from base url
  baseUrl = baseUrl.replace(/\/$/, '');

  return {
    url: `${baseUrl}/chat/completions`,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    model
  };
}

// 1. Analyze Wrong Question endpoint
app.post('/api/analyze-question', async (req, res) => {
  const { image, textInput, syllabus, grade, subject, apiConfig } = req.body;

  if (!apiConfig || !apiConfig.apiKey) {
    return res.status(400).json({ error: '请先在应用设置中配置大模型的 API Key。' });
  }

  const { url, headers, model } = getLLMConnection(apiConfig);

  // Construct prompt for the LLM
  const systemPrompt = `你是一个资深的K-12教育专家和大模型助手。你的任务是分析用户上传的错题，进行深度解析和自动分类归档。
当前学生选定年级：${grade || '未设定（请根据题目自动精确判断）'}
当前选定学科：${subject || '自动识别'}
参考教学大纲：${syllabus || '北京大纲（默认）'}

请返回以下JSON格式（请勿包含 Markdown 标记，直接返回 JSON 字符串）。
重要提示：对于所有的数学、物理公式等，必须使用 LaTeX 格式进行显示（如 \\\\(x^2\\\\) 或 $$$$y=kx+b$$$$）。
注意，在 JSON 字符串中，反斜杠字符必须进行正确的双重转义（即写为 \\\\( 或 \\\\frac，严禁写为单反斜杠的 \\( 或 \\frac），以保证返回的 JSON 能够被标准 JSON 解析器正确解析。

{
  "questionText": "提取后的题目文本（如果有公式，请使用LaTeX格式，例如 \\\\(x^2\\\\) 或 $$$$y=kx+b$$$$）",
  "subject": "自动分类的学科名称。必须精确归类为以下之一：数学、语文、英语、物理、化学、地理、生物、美术、音乐、体育、历史、道德与法治（政治）、信息技术",
  "grade": "自动识别本题最适用的具体年级。必须归类为具体年级之一，例如：小学一年级至小学六年级、初一至初三、高一至高三中的具体某一学年（如：小学三年级、初二、高一等）",
  "knowledgePoints": ["考查知识点1", "考查知识点2"],
  "difficulty": "难度等级：容易、中等、困难",
  "analysis": "错题深度分析，指出这道题的核心考查点、常见的坑和思路盲区",
  "explanationSteps": [
    {
      "step": 1,
      "title": "分析思路",
      "content": "解题的第一步，如何切入和思考"
    },
    {
      "step": 2,
      "title": "具体解题",
      "content": "详细的解题步骤"
    }
  ],
  "correctAnswer": "最终正确答案"
}`;

  const messages = [
    { role: 'system', content: systemPrompt }
  ];

  // If we have an image, and it's a multimodal request, check if model supports vision.
  // DeepSeek Chat (v3/v4) is text-only. If it's deepseek or custom text-only, we simulate OCR by sending text or combining prompt.
  // If the user uploads a simulated image and sends base64, we can describe it or process text input.
  if (image && (model.includes('gpt-4o') || model.includes('vl') || model.includes('vision') || model.includes('gemini') || model.includes('qwen') || apiConfig.provider === 'openai' || apiConfig.provider === 'gemini' || apiConfig.provider === 'qwen')) {
    messages.push({
      role: 'user',
      content: [
        { type: 'text', text: `请分析这张错题图片，提取内容并详细讲解知识点。输入文本描述（若有）：${textInput || '无'}` },
        { type: 'image_url', image_url: { url: image } }
      ]
    });
  } else {
    // Standard text completion (simulating OCR on the backend / frontend if the model is text-only)
    let userPrompt = `这里有一道错题需要解析。`;
    if (textInput) {
      userPrompt += `题目文字描述为：\n${textInput}\n`;
    } else {
      userPrompt += `[用户上传了图片，但由于当前模型是纯文本模型，因此前端已代为提取/模拟了题目的主要内容，请对其进行解析和详释。]\n`;
    }
    messages.push({ role: 'user', content: userPrompt });
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: 'json_object' }, // Ask for JSON output
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`LLM 接口返回错误: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    let resultText = data.choices[0].message.content.trim();
    
    // Clean markdown brackets if the LLM returned it wrapped in ```json
    if (resultText.startsWith('```')) {
      resultText = resultText.replace(/^```json\s*/i, '').replace(/```$/, '');
    }

    // Repair unescaped backslashes in JSON (common with LaTeX formulas)
    const repairedText = repairJsonBackslashes(resultText);
    const parsedResult = JSON.parse(repairedText);
    res.json(parsedResult);
  } catch (error) {
    console.error('Error analyzing question:', error);
    res.status(500).json({ error: error.message || '大模型调用失败，请检查 API 密钥、网络或接口配置。' });
  }
});

// 2. Generate Quiz Consolidation (举一反三) endpoint
app.post('/api/generate-quiz', async (req, res) => {
  const { originalQuestion, knowledgePoints, syllabus, grade, subject, count, apiConfig } = req.body;

  if (!apiConfig || !apiConfig.apiKey) {
    return res.status(400).json({ error: '请先在应用设置中配置大模型的 API Key。' });
  }

  const { url, headers, model } = getLLMConnection(apiConfig);

  const numQuestions = count || 5;

  const systemPrompt = `你是一个资深的K-12教育专家和大模型助手。你的任务是针对一道学生的错题，生成 ${numQuestions} 道练习题以巩固知识点（举一反三）。
参考教学大纲：${syllabus || '北京大纲（默认）'}
学生年级：${grade || '未设定'}
学科：${subject || '自动识别'}

生成规则：
1. 必须生成正好 ${numQuestions} 道题目。
2. 题目要围绕相同的核心考查点进行“举一反三”，转换场景、数据或题型，避免与原题一模一样。
3. 题目类型支持：单选题 (single_choice)、填空题 (fill_in_the_blank)、解答题 (math_solving)。
4. 难度梯度：其中必须有 1 到 2 道题目有一定深度和挑战性（中等偏难），其他题目为基础巩固题（中等或容易）。
5. 公式展示：所有公式均须使用 LaTeX 格式（例如 \\\\(f(x)\\\\) 或 $$$$x^2 - 4 = 0$$$$）。
重要提示：在 JSON 中，所有公式的反斜杠必须进行双重转义，输出双反斜杠（如 \\\\( 或 \\\\frac，千万不可写为单反斜杠的 \\( 或 \\frac），否则会导致 JSON 格式解析报错。

请返回以下JSON格式（请勿包含 Markdown 标记，直接返回 JSON 字符串）：
{
  "quizList": [
    {
      "id": 1,
      "type": "single_choice 或 fill_in_the_blank 或 math_solving",
      "difficulty": "容易 或 中等 或 困难",
      "questionText": "题目文本内容",
      "options": ["选项A", "选项B", "选项C", "选项D"], // 仅在 single_choice 类型时需要，否则为空数组 []
      "correctAnswer": "答案内容",
      "explanation": "详细的答案解析，讲清楚为什么这么做，涉及的公式"
    }
  ]
}`;

  const userPrompt = `原错题内容：
${JSON.stringify(originalQuestion)}

考查的核心知识点：
${(knowledgePoints || []).join(', ')}

请根据这些信息，生成巩固测验题。`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`LLM 接口返回错误: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    let resultText = data.choices[0].message.content.trim();

    if (resultText.startsWith('```')) {
      resultText = resultText.replace(/^```json\s*/i, '').replace(/```$/, '');
    }

    // Repair unescaped backslashes in JSON (common with LaTeX formulas)
    const repairedText = repairJsonBackslashes(resultText);
    const parsedResult = JSON.parse(repairedText);
    res.json(parsedResult);
  } catch (error) {
    console.error('Error generating quiz:', error);
    res.status(500).json({ error: error.message || '大模型调用失败，请检查 API 密钥、网络或接口配置。' });
  }
});

// Add a test endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend LLM Proxy Server is running on port ${PORT}`);
});
