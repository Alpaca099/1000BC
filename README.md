<div align="center">

# 1000亿分之一 · 1 in 100 Billion

**从地球历史上的所有人类中抽一个！**
*原版玩法体验 · 移动端深度防发烫优化 · 零构建纯前端开源重构版*

<p>
  <a href="https://alpaca099.github.io/1000BC/"><img src="https://img.shields.io/badge/Play_Online-1000亿分之一-e8a938?style=for-the-badge" alt="在线游玩"></a>
</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-d4a24c?style=flat-square" alt="Apache 2.0 License"></a>
  <img src="https://img.shields.io/badge/Build-Zero_Dependencies-3a3152?style=flat-square" alt="Zero Build">
  <img src="https://img.shields.io/badge/WebGL-Idle_Sleep_%2B_Analytic_Shader-2f7bff?style=flat-square" alt="WebGL Optimized">
  <img src="https://img.shields.io/badge/i18n-17_Languages_(Lazy)-18a974?style=flat-square" alt="17 Languages">
  <img src="https://img.shields.io/badge/Refactored_by-Antigravity-8b4dff?style=flat-square" alt="Refactored by Antigravity">
</p>

<p>
  <strong>在线游玩（手机 / 电脑直开）：</strong><a href="https://alpaca099.github.io/1000BC/">https://alpaca099.github.io/1000BC/</a>
</p>

<p>
  <a href="#界面预览">界面预览</a> ·
  <a href="#核心特性">核心特性</a> ·
  <a href="#移动端防发烫与能效优化">能效优化</a> ·
  <a href="#目录结构">目录结构</a>
</p>

</div>

---

## 项目简介

本项目基于 **小红书 `@双双最乖`** 创作的纯前端抽卡游戏 **[100bcards.com（1000亿分之一）](https://100bcards.com/)** 进行工程化重构与移动端能效优化，由 **Antigravity** 负责整体架构拆解、性能调优、交互增强与文档编写：

- **完整保留原版节奏**：沿用原版抽卡概率、市场货架与冷却节奏，零追踪、零广告。
- **专治手机发烫掉电**：重构 WebGL 着色器与静置休眠机制、拆离 3.8 MB 多语言词表按需懒加载、消除高频像素上传与重型 CSS 模糊滤镜，内置三档性能模式随心切换。
- **开箱即用零构建**：原生 HTML / CSS / ES6 模块化组织，无需构建步骤即可运行。
- **100% 互通兼容**：保留原版 `localStorage` 存档键（`human-archive-pixel-2`）与 25 位分享码编码，老存档和原版官网卡片分享码均可无缝互通。

---

## 界面预览

| 3D 箔纸卡包 & 同类卡包连开 | 像素立绘卡片 & 轻点瞬切 | 原版市场与冷却节奏 | 三档性能模式 & 存档备份 |
| :---: | :---: | :---: | :---: |
| <img src="docs/preview/home.jpg" alt="首页与同类卡包连开" width="210"> | <img src="docs/preview/card.jpg" alt="卡片展示与轻点切下一张" width="210"> | <img src="docs/preview/market.jpg" alt="市场货架与冷却" width="210"> | <img src="docs/preview/settings.jpg" alt="性能与设置弹窗" width="210"> |

---

## 核心特性

- **任意同类卡包连开**：除需要每次自定义姓名的 `前世回忆包` / `同名之缘包` 外，任何同类型卡包库存 `≥ 2` 包（基础包、地区包、多卡稀有包、黄金包等）均可在主页一键连抽，严格锁定当次卡包类型，拆完即止、绝不跨包误拆。
- **轻点屏幕瞬切下一张（按一下切一张）**：在同类连抽与多卡包（3 / 5 / 10 张）内，**轻点屏幕任意非按钮处**即可立刻切到下一张卡：
  - 点击六维属性、天赋标签、一生寿命、收藏心形或关闭弹窗均不会误触切卡；
  - 抽到 **SSR / UR** 时仍完整播放高稀有度出场演出并自动防误触；
  - 末张自动停住不误关，连抽途中可随时点左上角 `← 返回开包` 中止并完整保留剩余未开卡包。
- **防丢档多重保护**：内置 `localStorage + IndexedDB` 双写镜像自动恢复、`navigator.storage.persist()` 持久化申请、全渠道进站备份提醒，以及适合手机端一键复制/粘贴的压缩存档码（同时兼容 JSON 文件导入导出）。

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
    │   ├── save-vault.js       # localStorage + IndexedDB 双写镜像与压缩存档码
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

## 致谢与许可

- **原作致谢**：本项目原作 **《1000亿分之一》（[100bcards.com](https://100bcards.com/)）** 由 **小红书 `@双双最乖`** 创作，核心创意、人生生成模型与美术设计均归原作者所有。
- **工程重构与文档**：本项目模块化重构、同类连抽与轻点切卡交互、移动端能效优化及本 README 由 **Antigravity** 编写完成。
- **开源协议**：本项目仓库遵循 [Apache License 2.0](LICENSE)；内置 Noto Sans CJK 字体子集遵循 **SIL Open Font License 1.1**。
