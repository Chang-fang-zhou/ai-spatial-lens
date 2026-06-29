# AI 空间镜头

一个面向手机端的 Next.js + TypeScript PWA 小工具，用普通手机摄像头做出克制的“空间镜头 / 仿 3D 照片”体验。

## 当前 MVP 能力

- 打开手机后置摄像头并显示实时预览
- 支持低 / 中 / 高三档空间效果强度
- 在预览层叠加轻微景深、暗角、光晕、色差和玻璃质感
- 拍照后进入仿 3D 照片查看页
- 查看页支持陀螺仪控制，浏览器不支持时可用手指滑动模拟视差
- 支持保存照片到本地
- 支持作为 PWA 添加到手机主屏幕

## 技术栈

- Next.js App Router
- TypeScript
- `getUserMedia`
- `DeviceOrientationEvent`
- `next-pwa`
- 纯前端 Canvas + CSS 分层视差

## 本地运行

```bash
npm install
npm run dev
```

然后在浏览器打开：

```bash
http://localhost:3000
```

如果你想在手机上测试，建议让电脑和手机处于同一局域网，再使用开发机的局域网地址访问。

## 部署到 Vercel

这是一个纯前端为主的 Next.js PWA，适合直接部署到 Vercel。

### 方式一：最简单

1. 把 [ai-spatial-lens](</C:/Users/Fangzhou/Documents/New project 21/ai-spatial-lens>) 推到 GitHub 仓库
2. 打开 [Vercel](https://vercel.com/)
3. 选择 `Add New Project`
4. 导入这个 GitHub 仓库
5. Framework 选择会自动识别为 Next.js
6. 直接点击部署

### 方式二：可选的站点地址变量

如果你希望 `metadata` 里带上正式站点地址，可以在 Vercel 项目里添加环境变量：

```text
NEXT_PUBLIC_SITE_URL=https://你的域名.vercel.app
```

例如：

```text
NEXT_PUBLIC_SITE_URL=https://ai-spatial-lens.vercel.app
```

然后重新部署一次。

### 部署后如何在手机上安装

1. 用手机打开你的 Vercel 公网地址
2. 允许相机权限
3. 如果浏览器弹出安装提示，直接安装
4. iPhone 若没有自动提示，请用 Safari 的“分享” -> “添加到主屏幕”
5. 安卓可用 Chrome 菜单里的“安装应用”或“添加到主屏幕”

### 为什么部署后更适合手机独立使用

- Vercel 默认提供 HTTPS
- HTTPS 下相机和 PWA 权限更稳定
- 手机不需要和电脑在同一局域网
- 添加到主屏幕后更像独立应用

## 建议测试环境

- iPhone Safari 16+
- Android Chrome 120+
- 允许摄像头权限
- 若系统要求，请手动允许“动作与方向访问”

## 项目结构

```text
ai-spatial-lens/
├─ app/
├─ components/
├─ hooks/
├─ lib/
├─ public/
│  ├─ icons/
│  └─ manifest.json
├─ styles/
├─ next.config.ts
├─ package.json
└─ README.md
```

## 交互说明

### 首页

- 顶部显示标题和效果强度切换
- 中央是全屏风格的相机预览区域
- 底部中央是拍照按钮
- 左下角是说明按钮
- 右下角可尝试启用陀螺仪感应

### 拍照后

- 进入空间照片查看页
- 倾斜手机可触发轻微视差
- 若无陀螺仪权限，直接用手指在照片上滑动
- 底部支持保存和重拍

## 设计实现思路

### 实时镜头效果

预览阶段没有做真实 AI 深度估计，而是使用以下方式模拟空间镜头感：

- 视频层做轻微放大、对比度和饱和度提升
- 叠加中心清晰区与四周暗角
- 用蓝色系柔和高光模拟玻璃镜头反射
- 使用色差层和柔焦层增加轻微空间味道
- 结合手机倾斜数据，让视频层和光效层产生不同速度位移

### 照片查看阶段

拍照后使用同一张图做三层处理：

- 背景层：更模糊、位移更小
- 中间层：保留主体画面
- 前景层：仅保留中心区域并放大位移

这样可以在没有真实 depth map 的情况下，做出一个稳定的 2.5D 观感。

## 第二阶段可扩展方向

- 接入 Transformers.js / MiDaS / Depth Anything
- 生成真实 depth map
- 更精细的前景抠图与遮挡关系
- 左右眼视图导出
- 空间视频录制
- WebGL shader 版实时景深与位移

## 注意事项

- `next-pwa` 在开发模式默认关闭，生产构建时会生成 service worker
- 部分 iOS 浏览器必须在用户手势后才允许请求陀螺仪权限
- SVG 图标已可用于 PWA 原型，如要上更完整设备兼容性，可再补充 PNG 图标
- Vercel 线上环境默认就是 HTTPS，适合相机和安装到主屏幕的使用场景
