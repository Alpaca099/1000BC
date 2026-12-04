<div align="center">

# 1000亿分之一 · 1 in 100 Billion

**从地球历史上的所有人类中抽一个！**
*原版机制还原 · 移动端深度防发烫优化 · 零构建纯前端开源重构版*

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-d4a24c?style=flat-square" alt="Apache 2.0 License"></a>
  <img src="https://img.shields.io/badge/Build-Zero_Dependencies-3a3152?style=flat-square" alt="Zero Build">
  <img src="https://img.shields.io/badge/WebGL-Idle_Sleep_%2B_Analytic_Shader-2f7bff?style=flat-square" alt="WebGL Optimized">
  <img src="https://img.shields.io/badge/i18n-17_Languages_(Lazy)-18a974?style=flat-square" alt="17 Languages">
  <img src="https://img.shields.io/badge/Refactored_by-Antigravity-8b4dff?style=flat-square" alt="Refactored by Antigravity">
</p>

<p>
  <a href="#界面预览">界面预览</a> ·
  <a href="#原版机制还原">原版机制</a> ·
  <a href="#体验增强">体验增强</a> ·
  <a href="#移动端防发烫与能效优化">能效优化</a> ·
  <a href="#手机端游玩指南">手机端游玩</a> ·
  <a href="#快速运行与部署">本地运行</a>
</p>

</div>

---

## 项目简介

本项目是对纯前端抽卡游戏 **[100bcards.com（1000亿分之一）](https://100bcards.com/)** 的工程化重构与移动端能效优化版本，由 **Antigravity** 负责整体架构拆解、性能调优、交互增强与文档编写：

- **还原原版韵味**：撤除第三方魔改版的无冷却/无限刷包设定与广告弹窗，完整恢复原版市场货架、免费基础包、等级里程碑与礼物上限节奏。
- **专治手机发烫掉电**：重构 WebGL 着色器与休眠机制、拆离 3.8 MB 多语言词表按需懒加载、消除高频像素上传与重型 CSS 模糊滤镜，内置三档性能模式随心切换。
- **开箱即用零构建**：原生 HTML / CSS / ES6 模块化组织，无需 Webpack / Vite / Node，直接部署 GitHub Pages、Cloudflare Pages 或 Vercel 即可游玩。
- **100% 互通兼容**：完整保留原版 `localStorage` 存档键（`human-archive-pixel-2`）与 25 位分享码编码，老存档和原版官网卡片分享码均可无缝互通。

---

## 界面预览

| 3D 箔纸卡包 & 同类卡包连开 | 像素立绘卡片 & 轻点瞬切 | 原版市场与冷却节奏 | 三档性能模式 & 存档备份 |
| :---: | :---: | :---: | :---: |
| <img src="docs/preview/home.jpg" alt="首页与同类卡包连开" width="210"> | <img src="docs/preview/card.jpg" alt="卡片展示与轻点切下一张" width="210"> | <img src="docs/preview/market.jpg" alt="市场货架与冷却" width="210"> | <img src="docs/preview/settings.jpg" alt="性能与设置弹窗" width="210"> |

---

## 原版机制还原

所有核心数值与冷却统一收口在 [`src/config/rules.js`](src/config/rules.js)，方便审阅与二次定制：

| 机制项 | 本项目（还原原版节奏） | 常见第三方魔改版 |
| :--- | :--- | :--- |
| 初始基础包 | `10` 包 | 10 包 |
| 市场货架重置 | 每 **`15 分钟`** 整点刻度重置（`15m#` 槽位） | 15 秒重置 |
| 市场免费基础包 | 每次 **`×5`**，领取后 **`5 分钟`** 冷却 | ×50、无冷却 |
| 市场黄金名人包 | 每升 **`20 级`** 免费领取 **`1`** 包（20 / 40 / 60...） | 1 级领 10 包 |
| 每日礼物领取上限 | **`5` 份 / 天** | 无限次 |
| 存档与 25 位分享码 | 与原版官网完全互通，零追踪 / 零广告 | 附带广告与外链 |

---

## 体验增强

在不破坏任何掉率、冷却与经济平衡的前提下，针对高频操作做了顺手打磨：

- **任意同类卡包连开**：除需要每次自定义姓名的 `前世回忆包` / `同名之缘包` 外，任何同类型卡包库存 `≥ 2` 包（包括基础包、地区包、多卡稀有包、黄金包等）均可在主页一键进入连抽，并严格锁定当次卡包类型，拆完即止、绝不跨包误拆。
- **轻点屏幕瞬切下一张（按一下切一张）**：取消定时自动翻页，在同类连抽与多卡包（3 / 5 / 10 张）内，**轻点屏幕任意非按钮处**即可立刻切到下一张卡：
  - 点击六维属性、天赋标签、一生寿命、收藏心形或关闭弹窗均不会误触切卡；
  - 抽到 **SSR / UR** 时仍完整播放高稀有度出场演出并自动防误触，绝不会手快跳过金卡/彩卡；
  - 末张自动停住不误关，连抽途中可随时点左上角 `← 返回开包` 中止并完整保留剩余未开卡包。
- **JSON 存档导入 / 导出**：左下角 `i` 按钮内置存档备份与恢复，轻松跨设备迁移图鉴收藏。

---

## 移动端防发烫与能效优化

点击页面左下角 **`i`（性能与设置）** 可在三档模式间实时切换（自动持久化，手机端默认 `智能省电`，桌面端默认 `标准画质`）：

- **智能省电（`eco`，移动端默认）**：保留 3D 箔纸卡包、3D 旋转宝箱飞卡与切包演出，静置 1.2 秒彻底休眠 WebGL，关闭高耗能模糊与图鉴实时帧绘。
- **标准画质（`high`，桌面端默认）**：高精网格与贴图、完整动态像素图鉴与共享 WebGL 飞卡特效（静置 6 秒后自动休眠）。
- **极简护航（`lite`，老旧机型/减少动态偏好默认）**：零 WebGL 纯 2D 渲染、静态像素立绘与极简粒子，将功耗压至最低。

### 关键优化对比

| 优化维度 | 原版单文件实现 | 本项目优化后 |
| :--- | :--- | :--- |
| **首屏体积与解析** | 单个 `7.56 MB` HTML 同步阻塞解析，内联 Base64 字体/纹理与全 16 语种词典，启动展开 15 语种愿望表 | `11 KB` HTML + 可缓存独立 `.woff`/`.png`；16 国语言拆至 `src/i18n/`（共 `3.80 MB`），中文首屏 **0 KB** 额外语言下载与展开 |
| **WebGL 着色器算力** | 片元着色器每像素 4 次有限差分 `height()` 估算梯度，44×72 网格全时 60/120Hz `rAF` 满载 | 重构为单次解析梯度 `heightGrad()`（片元 ALU 降约 70%）；移动端 `20×32` 网格、`DPR ≤ 1.2`、`low-power` GPU |
| **WebGL 静置功耗** | 持续空转渲染 + 多达 5 个并发 WebGL 上下文 + 每帧 CSS `drop-shadow` 模糊滤镜 | 静置 `1.2s / 6s` **彻底停止 rAF 与定时器**（0% 着色器占用）；3 个全屏特效合并为 **1 个共享 Overlay**，播完即缩回 `1×1` 隐藏 |
| **像素立绘与图鉴** | 全局 `110ms` 常驻 `setInterval`，图鉴页每秒高达 ~180 次 `putImageData` 上传 | 按需调度，无可见立绘时 **0 定时器**；省电/极简模式下对图鉴缩略图静态绘制首帧 |
| **CSS 合成与重排** | `background-attachment: fixed`、全屏 `backdrop-filter: blur`、无限 `background-position` / `hue-rotate()` 与 SMIL 动画、粒子循环每帧 `getBoundingClientRect()` | 移除固定背景与隐藏页动画；省电模式禁用高耗能滤镜与持续梯度重绘；缓存经验条坐标实现零回流，连抽防抖落盘 |

---

## 目录结构

```text
.
├── index.html                  # 11 KB 语义化入口（零追踪 / 零广告）
├── serve.ps1                   # Windows 零依赖本地静态预览脚本
├── LICENSE                     # Apache License 2.0
├── docs/preview/               # README 界面预览图
├── styles/
│   ├── main.css                # 桌面纸纹、卡片排版与仪式样式
│   └── perf.css                # 三档能效降耗、连抽提示与设置弹窗样式
├── assets/
│   ├── fonts/                  # Noto Sans CJK 子集字体 (OFL-1.1)
│   └── textures/               # 独立可缓存纹理 (desk.png / paper.png)
└── src/
    ├── config/rules.js         # 原版规则、冷却与连抽配置中心
    ├── core/
    │   ├── perf.js             # 三档性能模式自适应管理
    │   ├── data-names.js       # 姓名罗马化与本地化表
    │   ├── data-historical.js  # 历史名人与职业数据
    │   ├── engine-person.js    # 1000亿确定性人生生成引擎
    │   ├── engine-packs.js     # 卡包、等级曲线、存档与防抖持久化
    │   └── i18n.js             # 17 国语言按需懒加载运行时
    ├── i18n/                   # 16 个按需动态加载语言包
    ├── render/
    │   ├── pixel-art.js        # 像素场景立绘引擎（按需调度）
    │   ├── pack-3d.js          # 3D 箔纸卡包引擎（解析梯度 + 静置休眠 + 共享 Overlay）
    │   └── audio-fx.js         # Web Audio 合成音效与粒子系统
    └── ui/
        ├── game-ui.js          # 开包撕口、同类连抽、轻点切卡与图鉴界面
        ├── market-share.js     # 市场货架、托盘与 25 位分享码编解码
        └── progression.js      # 等级经验、3D 宝箱、奖杯与性能设置面板
```

---

## 手机端游玩指南

本项目本身就是按手机竖屏交互设计的纯静态网页（支持触控撕包、手势划卡、轻点瞬切、iOS Safari 音效激活与底部安全区适配），**打开即自动识别触屏设备并切换为 `智能省电（eco）` 模式**，手机端无需安装任何 App，可通过以下任意方式直接游玩：

### 方式一：GitHub Pages 在线直玩（最省事）

1. 在 GitHub 仓库打开 **Settings → Pages**。
2. 在 **Build and deployment → Source** 选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)` 并点击 **Save**。
3. 等待约 1 分钟，手机浏览器直接访问 `https://<你的用户名>.github.io/<仓库名>/` 即可游玩（本项目所有资源均为相对路径，原生兼容子路径部署）。

### 方式二：Cloudflare Pages / Vercel（国内访问更稳）

1. 登录 [Cloudflare Pages](https://pages.cloudflare.com/) 或 [Vercel](https://vercel.com/) 并关联本 GitHub 仓库。
2. **构建命令（Build command）留空**，输出目录填 `.` 或留空，点击部署即可获得免费全球 CDN HTTPS 链接，手机打开速度更快。

### 方式三：同 Wi-Fi 局域网手机直连（本地调试）

不要在手机上访问 `127.0.0.1`（那是设备自身的回环地址）。让电脑监听局域网网卡后，手机连接同一个 Wi-Fi，用浏览器访问 `http://<电脑局域网IP>:8787/` 即可：

```bash
# Python 3（绑定所有网卡）
python3 -m http.server 8787 --bind 0.0.0.0

# Node.js
npx serve -l tcp://0.0.0.0:8787 .
```

> 提示：在 Windows 上可在命令行运行 `ipconfig` 查看无线局域网适配器下的 `IPv4 地址`（如 `192.168.x.x`）；若手机无法连接，请检查 Windows 防火墙是否放行对应端口。

---

## 快速运行与部署

### 本机本地预览

因多语言按需脚本加载与字体资源需要 HTTP 环境，请使用任意静态服务器启动（勿直接 `file://` 双击打开）：

```powershell
# Windows（无需安装 Node 或 Python）
powershell -ExecutionPolicy Bypass -File .\serve.ps1
# 浏览器打开 http://127.0.0.1:8787/（端口冲突可加 -Port 18787）
```

```bash
# Python 3
python3 -m http.server 8787

# Node.js
npx serve -l 8787 .
```

---

## 致谢与许可

- **原作致谢**：游戏核心创意、人生生成模型与美术设计源自 **[100bcards.com（1000亿分之一）](https://100bcards.com/)**。
- **工程重构与文档**：本项目模块化重构、原版规则还原、同类连抽与轻点切卡交互、移动端能效优化及本 README 由 **Antigravity** 编写完成。
- **开源协议**：本项目仓库遵循 [Apache License 2.0](LICENSE)；内置 Noto Sans CJK 字体子集遵循 **SIL Open Font License 1.1**。
