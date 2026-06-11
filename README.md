# 三角洲行动 · DELTA OPS 3D

基于 **Three.js + Vite** 的 3D 第一人称射击网页游戏。波次生存模式：在沙漠小镇中抵御一波波敌人进攻。

## 操作方式

| 按键 | 功能 |
|---|---|
| W A S D | 移动 |
| 鼠标 | 瞄准 / 左键射击 |
| Shift | 冲刺 |
| 空格 | 跳跃 |
| R | 换弹 |

爆头一击必杀。每清空一波获得 60 发备用弹药，敌人数量和速度逐波递增。

## 本地开发

```bash
npm install
npm run dev        # 启动开发服务器 http://localhost:3000
```

## 构建生产版本

```bash
npm run build      # 输出到 dist/ 目录
npm run preview    # 本地预览生产构建
```

## 部署到网页端

### 方式一：Vercel（推荐，零配置）

```bash
npm i -g vercel
vercel             # 在项目根目录执行，按提示操作即可
```

或将代码推到 GitHub 后，在 [vercel.com](https://vercel.com) 导入仓库，框架选 **Vite**，自动构建部署。

### 方式二：Netlify

将代码推到 GitHub 后，在 [netlify.com](https://netlify.com) 导入仓库：
- Build command: `npm run build`
- Publish directory: `dist`

或直接拖拽 `dist/` 文件夹到 Netlify Drop 页面。

### 方式三：GitHub Pages

```bash
npm run build
# 将 dist/ 目录内容推送到 gh-pages 分支
npx gh-pages -d dist
```

项目已配置 `base: './'` 相对路径，子目录部署无需额外修改。

### 方式四：任意静态服务器 / 国内云

构建产物 `dist/` 是纯静态文件，可直接上传到：
- 阿里云 OSS / 腾讯云 COS（开启静态网站托管）
- 任何 Nginx / Apache 服务器

## 项目结构

```
delta-ops/
├── index.html              # 入口页面 + HUD 结构
├── vite.config.js          # 构建配置（相对路径，兼容子目录部署）
├── package.json
└── src/
    ├── main.js             # 游戏主入口与主循环
    ├── core/
    │   ├── engine.js       # 渲染器、场景、相机、灯光
    │   ├── input.js        # 键鼠输入与指针锁定
    │   └── audio.js        # WebAudio 合成音效（无外部资源）
    ├── game/
    │   ├── map.js          # 沙漠地图、障碍物、碰撞检测
    │   ├── player.js       # 玩家移动、物理、武器视图模型
    │   ├── enemies.js      # 敌人生成与 AI（追击、视线检测、开火）
    │   └── weapon.js       # 射击、命中判定、换弹、曳光弹
    └── ui/
        ├── hud.js          # HUD 状态更新
        └── hud.css         # 界面样式
```

## 技术要点

- 射线检测命中判定，障碍物可遮挡子弹与敌人视线
- 圆柱近似碰撞体，玩家与敌人均不可穿墙
- 敌人 AI：远距离追击 + 近距离开火 + 视线遮挡判断
- 全部音效由 WebAudio 实时合成，零外部资源依赖，构建产物 < 200KB（gzip 后）
