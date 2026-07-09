# Flowen

面向有英语基础、但听说输出薄弱的成年学习者的移动优先英语训练 PWA。

## 本地运行

```bash
node server.mjs
```

然后访问 `http://127.0.0.1:4173`。

## 已实现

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

## 手机端本地预览

电脑和手机需要连接同一个 Wi-Fi。

```bash
node server.mjs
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

## Docker 部署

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

正式环境应在容器前配置 HTTPS 域名或通过 Kubernetes Ingress / 公司内部网关提供 TLS。

## CI/CD

`.gitlab-ci.yml` 包含：

- JavaScript 语法校验
- Docker 镜像构建
- 推送至项目容器镜像仓库

CI Runner 需要支持 Docker-in-Docker，并提供 `CI_REGISTRY`、`CI_REGISTRY_USER`、`CI_REGISTRY_PASSWORD` 和 `CI_REGISTRY_IMAGE`。镜像标签使用当前分支 slug。

## iPhone 安装

使用 Safari 打开正式的 HTTPS 地址，然后：

1. 点击 Safari 的“分享”按钮。
2. 选择“添加到主屏幕”。
3. 开启“作为 Web App 打开”。
4. 点击“添加”。

项目已包含 180、192、512 像素应用图标、Web App Manifest 和离线 Service Worker。
