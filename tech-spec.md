# 破界 KAIRO — 技术规划

## 依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| react | ^19 | UI 框架 |
| react-dom | ^19 | DOM 渲染 |
| react-router-dom | ^7 | 7 页面客户端路由 |
| gsap | ^3.12 | 核心动画引擎（含 ScrollTrigger, SplitText 插件） |
| lenis | ^1.2 | 惯性平滑滚动 |
| three | ^0.170 | 3D 场景引擎 |
| @react-three/fiber | ^9 | React Three.js 渲染器 |
| @react-three/drei | ^10 | R3F 辅助工具（OrbitControls 等） |
| tailwindcss | ^4 | 样式系统 |
| @tailwindcss/vite | ^4 | Vite 集成 |
| typescript | ^5.7 | 类型系统 |
| @types/react | ^19 | React 类型 |
| @types/react-dom | ^19 | ReactDOM 类型 |
| @types/three | ^0.170 | Three.js 类型 |
| vite | ^6 | 构建工具 |
| @vitejs/plugin-react | ^4 | Vite React 插件 |

> GSAP 的 SplitText 和 ScrollTrigger 为免费插件，随 gsap 包附带，需注册后使用。

---

## 组件清单

### 布局组件

| 组件 | 来源 | 复用 | 说明 |
|------|------|------|------|
| PageLayout | 自建 | 全部页面 | 包裹导航、内容区、页脚，管理 Lenis 实例和滚动同步 |
| Navbar | 自建 | 全部页面 | 固定定位，滚动背景渐变，移动端全屏菜单，含 open/close 状态 |
| Footer | 自建 | 全部页面 | 四行结构（CTA标题/导航网格/社交链接/版权），z-index 1 确保 3D 场景可覆盖 |
| CustomCursor | 自建 | 全部页面 | 全局浮动圆点，hover 可点击元素时放大，仅桌面端 |
| ScrollProgress | 自建 | 全部页面 | 固定在视口边缘的背景图进度条，z-index 10 |
| ScrollIndicator | 自建 | 首页 Hero | 噪点纹理 + 浮动动画的滚动提示，首次滚动后淡出 |
| ArticleCard | 自建 | 首页/博客/归档 | 文章卡片：图片区(4:5) + 元数据行 + 标题 + 描述 + 标签区 |
| CategoryTag | 自建 | 多处 | 括号装饰的分类标签，含活跃状态（红色强调） |

### 页面组件

| 组件 | 说明 |
|------|------|
| HomePage | 首页：全屏 Hero（含 ScrollIndicator）→ 精选博文 → 3D 场景 → 联系 CTA |
| BlogPage | 博客：筛选系统 + 搜索 + 文章网格，支持分类/标签/搜索联动 |
| BlogDetailPage | 详情：长文阅读 + 分享组件 + 滚动进度条 + 相关文章推荐 |
| AboutPage | 关于：个人简介 + 职业时间轴 + 人物志网格 |
| ContactPage | 联系：大型手风琴 FAQ + 全宽表单 |
| ArchivePage | 归档：照片网格 + 电影档案 + 月度统计 |
| WorksPage | 作品：3D 卡片翻转效果 + 项目展示 |
| ReadingPage | 读书：年度书籍列表 + 阅读数据可视化 |

### Hooks

| Hook | 说明 |
|------|------|
| useLenis | 初始化 Lenis 实例，在 RAF 循环中同步 ScrollTrigger，暴露 scrollTo 方法 |
| useGsapSplitText | 封装 SplitText 字符分割 + 清理逻辑，避免内存泄漏 |

---

## 动画实现表

| 动画 | 库 | 实现方式 | 复杂度 |
|------|------|----------|--------|
| 全局平滑滚动 | Lenis | 每帧 RAF 中 lenis.raf()，同时 ScrollTrigger.update() 同步 | 中 |
| 页面转场 — 标题字符裁切滑入 | GSAP + SplitText | SplitText 分割字符，stagger 从顶部 overflow-hidden 容器 translateY 进入，duration 0.75s，stagger 0.03s | 高 |
| 导航栏滚动背景渐变 | GSAP ScrollTrigger | start: "top top"，end: "100vh"，scrub true，背景色从 transparent 渐变到 rgba(17,17,17,0.95) | 低 |
| 自定义光标 — 跟随 + 放大 | CSS transition + React state | position: fixed，transform translate3d，hover 状态切换 scale（0.5rem → 1.5rem），transition 0.35s | 中 |
| 滚动指示器浮动 | CSS @keyframes | translateY(0) → translateY(1rem) → translateY(0)，2s ease-in-out infinite | 低 |
| 滚动指示器淡出 | GSAP ScrollTrigger | 首次滚动触发 opacity → 0 | 低 |
| 滚动进度条 | CSS background-position | background-size: 100% 200%，通过 ScrollTrigger 驱动 background-position 百分比变化，0.3s 过渡 | 低 |
| 文章卡片图片悬停缩放 | CSS transition | transform scale(1.05)，0.6s cubic-bezier(0.65, 0, 0.35, 1) | 低 |
| 手风琴展开/收起 | GSAP | height: 0 → auto（通过 scrollHeight），stagger 子元素淡入 | 中 |
| 3D 形状场景 — 中心环面结 + 6 卫星 | Three.js + R3F | TorusKnotGeometry + 6 种几何体，MeshPhysicalMaterial（transmission/clearcoat/ior），线框叠加，卫星通过 useFrame 绕中心旋转 | 高 |
| 3D 卡片翻转 | CSS 3D transform | perspective + rotateY(180deg) 双面卡片，hover 触发 | 中 |
| 博客筛选联动 | React state | 分类/标签/搜索三者联动，无动画库依赖 | 低 |
| 移动端菜单汉堡 → 叉动画 | CSS transition | 两条线分别 translateY + rotate，0.3s cubic-bezier(0.65, 0, 0.35, 1) | 低 |

---

## 状态与逻辑

### Lenis ↔ GSAP ScrollTrigger 同步

Lenis 接管原生滚动后，GSAP ScrollTrigger 无法自动感知滚动位置。需要在 Lenis 的 `scroll` 事件中手动调用 `ScrollTrigger.update()`，并在 RAF 循环中驱动 `lenis.raf()`。此同步逻辑集中在 `useLenis` hook 中，通过 PageLayout 在所有页面共享单一 Lenis 实例。

### 路由动画协调

React Router 页面切换时，新页面的 Hero 标题需要触发入场动画。实现方式：在每个页面的 Hero 区块使用 GSAP + SplitText 进行字符分割入场，配合 `useLayoutEffect` 在组件挂载时触发。不需要额外的路由过渡包裹器——每个页面独立管理自身的入场动画时序。

### 移动端 3D 降级

Three.js 3D 场景在移动端（≤768px）通过 `matchMedia` 检测降级为静态图片，避免性能问题和触摸交互冲突。降级决策在组件挂载时一次性做出，不响应窗口 resize（避免运行时切换导致的资源加载问题）。

---

## 其他关键决策

### 不使用 shadcn/ui

项目视觉体系高度定制化（暗色主题、特定字体层级、粗野主义装饰元素、3D 场景），shadcn 的默认样式和组件模式会引入大量覆盖工作。所有组件从零自建，通过 Tailwind 工具类直接实现。

### 字体加载策略

四款字体（Prata、DM Sans、Cormorant Garamond、IBM Plex Mono）均通过 Google Fonts 加载，使用 `font-display: swap` 确保文字在加载期间可见。在 CSS 中定义 font-family 变量，通过 Tailwind 配置映射。

### 图片处理

文章卡片图片（4:5 竖版比例）和照片网格图片使用响应式图片（srcset + sizes），格式优先 WebP 并回退 JPEG。Three.js 纹理通过 drei 的 `useTexture` 加载。
