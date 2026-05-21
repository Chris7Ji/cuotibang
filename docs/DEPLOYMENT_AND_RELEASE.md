# AI错题帮部署与手机发布指南

## 1. 本地完整运行

安装依赖：

```bash
npm install
```

启动后端：

```bash
npm run server
```

启动前端：

```bash
npm run dev
```

访问：

```text
http://localhost:5173
```

## 2. 本地生产包运行

构建：

```bash
npm run build
```

运行完整前后端：

```bash
npm run server
```

访问：

```text
http://localhost:3001
```

生产模式下，Express 会同时托管：

- 前端静态资源：`dist/`
- 后端 API：`/api/*`

## 3. 必要环境变量

复制示例文件：

```bash
cp .env.example .env
```

短信验证码：

```bash
SMS_WEBHOOK_URL=https://your-sms-gateway.example.com/send
```

邮箱验证码：

```bash
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-account@example.com
SMTP_PASS=your-password
SMTP_FROM=your-account@example.com
```

大模型配置暂时在 APP 的“应用设置”里手工配置。生产环境建议改为后端安全保存模型密钥，不要让学生端直接保存 API Key。

## 4. Docker 部署

构建镜像：

```bash
docker build -t ai-wrong-question-helper .
```

运行：

```bash
docker run -p 3001:3001 --env-file .env ai-wrong-question-helper
```

访问：

```text
http://localhost:3001
```

## 5. 云端部署建议

### 单机部署

适合 MVP 和内测：

1. 购买云服务器。
2. 安装 Node.js 22 或 Docker。
3. 配置 `.env`。
4. 执行 `npm ci && npm run build && npm start`。
5. 用 Nginx 或云负载均衡配置 HTTPS 域名。

### 前后端分离部署

适合正式上线：

1. 前端 `dist/` 部署到 Vercel、Netlify、Cloudflare Pages、阿里云 OSS 静态网站、腾讯云 COS 静态网站。
2. 后端 `server.js` 部署到云服务器、容器服务或 Serverless。
3. 前端构建时设置：

```bash
VITE_API_BASE_URL=https://api.your-domain.com npm run build
```

## 6. 手机端测试

### PWA 安装测试

iPhone Safari：

1. 打开 HTTPS 站点。
2. 点击分享。
3. 选择“添加到主屏幕”。
4. 从桌面图标启动，检查是否全屏运行。

Android Chrome：

1. 打开 HTTPS 站点。
2. 点击浏览器菜单。
3. 选择“安装应用”或“添加到主屏幕”。

测试重点：

- 启动页是否正常显示。
- 中国大陆手机号验证码、 中国大陆邮箱验证码、海外邮箱验证码登录是否正常。
- 拍照权限是否能申请。
- 相册上传是否可用。
- 错题归档、讲解、举一反三是否闭环。
- 离线再次打开是否能加载基础页面。

## 7. 应用商店发布路线

### iOS

推荐路线：

1. MVP 阶段：先用 PWA 内测。
2. 正式上架：使用 Capacitor 把 Web APP 封装为 iOS 原生壳。
3. 用 Xcode 配置签名、权限、图标、启动页。
4. 通过 TestFlight 测试。
5. 提交 App Store 审核。

需要准备：

- Apple Developer 账号。
- 隐私政策 URL。
- 未成年人数据保护说明。
- 相机、相册权限说明。
- 如果使用 AI，准备模型输出免责声明和内容安全说明。

### Android

推荐路线：

1. MVP 阶段：PWA 或 TWA。
2. 正式上架：Capacitor Android 或 Trusted Web Activity。
3. 用 Android Studio 生成签名包。
4. 提交 Google Play 或国内安卓应用市场。

需要准备：

- 隐私政策 URL。
- 相机、存储、网络权限说明。
- 短信验证码服务备案材料。

### HarmonyOS

HarmonyOS 4.x：

- 可先兼容 Android 版本进行内测。

HarmonyOS 5/6：

- 建议单独开发 ArkTS + ArkUI 原生客户端。
- 复用当前后端 API、启动图、产品流程和数据模型。
- 用 DevEco Studio 构建并提交华为应用市场。

## 8. 上线前检查清单

- `npm test` 全部通过。
- `npm run build` 成功。
- 真实短信服务可发送验证码。
- 真实邮箱 SMTP 可发送验证码。
- 大模型 API Key 不写死在前端代码里。
- HTTPS 域名可访问。
- 隐私政策、用户协议、儿童/未成年人保护条款已准备。
- 图片上传、OCR、AI 讲解日志有脱敏和删除机制。
- 生产数据库替代本地 `localStorage` 和 IndexedDB。
