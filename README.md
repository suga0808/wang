# Flowen

面向有英语基础、但听说输出薄弱的成年学习者的移动优先英语训练 PWA。

## 适合的使用方式

Flowen 当前是纯前端 PWA，最适合部署到个人公网静态托管平台，比如 Cloudflare Pages 或 Vercel。部署后你会得到一个长期 HTTPS 地址，可以在 iPhone 上用手机流量、任意 Wi-Fi 打开，并添加到主屏幕。

## 本地运行

```bash
npm run dev
```

然后访问 `http://127.0.0.1:4173`。

## 生成发布包

```bash
npm run check
npm test
npm run build
```

发布包会生成在 `dist/` 目录。发布前可以本地预览这份最终产物：

```bash
npm run preview
```

然后访问 `http://127.0.0.1:4173`。

## 已实现

- 7 天听说训练：首听不显示原文，按 4 个信息点自评；精听跟读后看中文释义，接着无稿答题、换题复测
- 首日/末日对照与隔日复习，记录保存在本机；麦克风录音只在当前步骤回听，不上传或给发音评分
- 每日短句与短语：7 组，每组 2 个短句和 2 个短语，支持中文提示、正常/慢速美音及本地掌握标记
- 复习笔记：按训练日预先归档重点语句（含跟读句）、短语与词汇；词汇包含美式 IPA、词性和中英文释义，可播放美音、隐藏中文或单条揭晓、跨天收藏
- 导入 GPT 练习：复制导入页的提示词到 ChatGPT，粘贴返回的 Flowen JSON 并预览，可按日期保存复盘和双语卡片。也支持粘贴或选择 TXT、Markdown 归档原文；不读取聊天链接、原始录音或整个账号数据包。同日不同复盘可确认后另存，内容不上传。
- 分级听力材料：从短更新、生活留言过渡到付款故障和评测汇报。播放美音后可独立显示英文原文和中文释义，并核对要点、回答迁移问题。
- 美式 IPA：单元音、双元音、带 r 的元音及辅音；通过例词、发音位置提示和易混音听辨练习
- 所有示范使用设备的美式英语合成语音（仅使用 `en-US`，没有可用美音时不会切换到其他口音）；麦克风需要 HTTPS 或本机预览与用户授权，可不录音继续训练
- 今日任务、连续学习与学习进度
- Flowen AI 教练品牌角色与统一 SVG 图标系统
- 紧凑的四步每日学习旅程
- 地图式 12 周课程路径、章节解锁与里程碑
- 真实语速精听、盲听、倍速、听写和连读提示
- 跟读录音交互与多维反馈
- 主动词汇闭环与本地学习状态
- 22 个示例词汇，覆盖日常口语、生活、沟通、工作、旅游、雅思和托福
- 美式音标、词性、中文释义及双语场景例句
- 跟读评分完成后解锁句子中文释义与核心表达
- AI 场景对话和逐轮表达建议
- 训练完成奖励、XP 与连续学习反馈
- 间隔复习页、能力雷达图与 AI 针对性建议
- 响应式桌面/手机布局、PWA 离线缓存

当前版本是无需依赖即可运行的高保真 MVP；语音识别和 AI 反馈使用前端演示逻辑，便于后续接入云端或端侧模型。

## 个人长期在线部署：Cloudflare Pages 推荐

Cloudflare Pages 适合个人长期使用，不需要自己的电脑保持开机。

### 方式 A：连接个人 Git 仓库

1. 把项目推到你的个人 GitHub / GitLab 仓库。
2. 登录 Cloudflare，进入 Workers & Pages，创建 Pages 项目。
3. 选择连接 Git 仓库。
4. 构建配置填写：
   - Framework preset：None / 无框架
   - Build command：`npm run build`
   - Build output directory：`dist`
5. 部署完成后会得到类似下面的长期 HTTPS 地址：

```text
https://flowen-english-app.pages.dev
```

仓库里已加入 `wrangler.toml`：

```toml
name = "flowen-english-app"
pages_build_output_dir = "./dist"
compatibility_date = "2026-07-10"
```

### 方式 B：手动上传发布包

```bash
npm run build
npx wrangler pages deploy dist --project-name flowen-english-app --branch codex/flowen-english-app
```

首次运行会让你登录 Cloudflare。部署成功后终端会输出可访问的 HTTPS 地址。

## 个人长期在线部署：Vercel 备选

项目已包含 `vercel.json`，内置了构建命令、输出目录、安全响应头和单页应用回退规则。

### 方式 A：连接个人 Git 仓库

1. 登录 Vercel，导入你的个人 GitHub / GitLab 仓库。
2. 保持默认配置即可；如需手动填写：
   - Framework Preset：Other
   - Build Command：`npm run build`
   - Output Directory：`dist`
3. 部署完成后会得到类似下面的长期 HTTPS 地址：

```text
https://flowen-english-app.vercel.app
```

### 方式 B：命令行部署

```bash
npm run build
npx vercel --prod
```

首次运行会让你登录 Vercel 并关联项目。

## iPhone 打开和安装

1. 在 iPhone 上用 Safari 打开 Cloudflare Pages 或 Vercel 生成的 HTTPS 地址。
2. 点击底部“分享”按钮。
3. 选择“添加到主屏幕”。
4. 如果页面显示“作为 Web App 打开”，保持开启。
5. 点击“添加”。
6. 之后从主屏幕图标打开，就会像独立 App 一样运行。

请使用正式 HTTPS 地址安装。`http://127.0.0.1:4173` 只属于当前电脑，不能给手机长期使用。

项目已包含 180、192、512 像素应用图标、Web App Manifest 和离线 Service Worker。

## 个人隐私与学习记录

- 当前版本的学习进度保存在浏览器 `localStorage` 中。
- 换手机、清除 Safari 网站数据或卸载主屏幕 Web App 后，学习记录可能丢失。
- 如果你后续想长期认真使用，建议继续接入 Supabase、Firebase 或 Cloudflare D1 做账号和云同步。
- 项目已默认加上 `robots.txt` 与 `X-Robots-Tag: noindex, nofollow`，用于降低被搜索引擎收录的概率。不过只要部署到公网，任何拿到链接的人理论上都能访问；如需真正私密，需要开启平台访问保护或登录系统。

## 手机端本地预览

电脑和手机需要连接同一个 Wi-Fi。

```bash
npm run dev
```

查询 Mac 的局域网地址：

```bash
ipconfig getifaddr en0
```

假设输出为 `192.168.1.23`，在 iPhone Safari 中访问：

```text
http://192.168.1.23:4173
```

`127.0.0.1` 只能从当前电脑访问，不能直接填到手机浏览器。局域网 HTTP 适合预览；离线缓存、安装和麦克风等完整 PWA 能力应使用 HTTPS。

## 手机流量或任意 Wi-Fi 临时访问

无需手机和电脑处于同一网络，运行：

```bash
./scripts/public-preview.sh
```

脚本会：

1. 检查并按需启动本地 Flowen 服务。
2. 通过 Cloudflare Quick Tunnel 创建随机 HTTPS 地址。
3. 在终端输出类似下面的链接：

```text
https://random-words.trycloudflare.com
```

把该地址发到 iPhone，使用 Safari 打开即可。链接在脚本运行期间有效，按 `Ctrl+C` 后失效；每次启动通常会生成不同地址。任何拿到链接的人都能访问，因此只适合开发和临时演示，不要放入真实隐私数据。

## 可选：自有服务器 Docker 部署

构建并启动：

```bash
docker compose up -d --build
```

默认访问端口为 `8080`：

```text
http://服务器地址:8080
```

如需修改端口：

```bash
FLOWEN_PORT=80 docker compose up -d --build
```

如果你以后购买云服务器，也可以用这套 Docker 配置长期运行。正式环境应在容器前配置 HTTPS 域名，例如 Nginx/Caddy 反向代理、云厂商负载均衡或 Kubernetes Ingress。

对你当前的个人学习场景，Cloudflare Pages / Vercel 更省心；Docker 方案适合你未来需要后端、数据库或更强访问控制时再考虑。

## CI/CD

`.gitlab-ci.yml` 包含：

- JavaScript 语法校验
- `dist/` 静态发布包生成
- Docker 镜像构建
- 推送至项目容器镜像仓库

CI Runner 需要支持 Docker-in-Docker，并提供 `CI_REGISTRY`、`CI_REGISTRY_USER`、`CI_REGISTRY_PASSWORD` 和 `CI_REGISTRY_IMAGE`。镜像标签使用当前分支 slug。
