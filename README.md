# AI错题帮本地运行说明

## 功能范围

当前版本是可直接运行的移动端 PWA 原型，已实现：

- 精美启动页。
- 中国大陆手机号验证码快捷登录，也支持邮箱验证码登录。
- 海外邮箱验证码登录。
- 用户管理与年级/大纲配置。
- 错题拍照、相册上传、文字辅助输入。
- 错题自动分类、年级识别、知识点归档。
- AI 讲解与解题步骤展示。
- 5 道举一反三巩固练习。
- 错题本搜索、按学科筛选、删除、统计。
- PWA manifest 与 service worker，可添加到手机主屏幕。

## 自动化测试

一键执行单元测试、系统 API 测试、手机端功能测试和性能门禁：

```bash
npm test
```

单独执行：

```bash
npm run test:unit
npm run test:system
npm run test:functional
npm run test:performance
```

第一次运行功能测试如提示缺少浏览器：

```bash
npx playwright install chromium
```

## 验证码登录

登录页支持两种验证码方式：

- 中国大陆：默认手机号短信验证码快捷登录，也可切换为邮箱随机验证码登录。
- 海外：邮箱随机验证码登录。

本地开发需要先启动后端服务：

```bash
npm run server
```

然后启动前端：

```bash
npm run dev
```

### 邮箱真实发送配置

如果需要把验证码真实发送到邮箱，需要配置 SMTP 环境变量后启动后端：

```bash
SMTP_HOST=smtp.example.com \
SMTP_PORT=465 \
SMTP_SECURE=true \
SMTP_USER=your-account@example.com \
SMTP_PASS=your-password \
SMTP_FROM=your-account@example.com \
npm run server
```

未配置 SMTP 时，后端会生成随机验证码并打印到 `npm run server` 控制台，前端也会在开发模式展示该验证码，方便本地调试。

### 手机短信真实发送配置

当前短信发送预留为 webhook 方式，后续可接入阿里云短信、腾讯云短信或其他短信网关。配置：

```bash
SMS_WEBHOOK_URL=https://your-sms-gateway.example.com/send npm run server
```

后端会向该地址发送：

```json
{
  "phone": "+86-13800138000",
  "code": "123456",
  "scene": "ai_wrong_question_login"
}
```

未配置短信服务时，验证码会打印在 `npm run server` 控制台，用于本地开发调试。

## 部署和发布

完整部署、Docker、PWA 手机测试、iOS/Android/HarmonyOS 发布路线见：

[docs/DEPLOYMENT_AND_RELEASE.md](docs/DEPLOYMENT_AND_RELEASE.md)
