# 光影集 · 个人摄影作品集

一个纯静态的摄影展示网站，无框架、无构建工具，单文件 `index.html` + 本地图片资源，可直接部署到 GitHub Pages。

## 本地预览

直接用浏览器打开 `index.html` 即可；或在本目录启动静态服务：

```bash
python3 -m http.server 8000
# 访问 http://localhost:8000
```

## 目录结构

```
photo-site/
├── index.html          # 页面入口（内联 CSS / JS）
├── assets/
│   └── photos/         # 优化后的作品图 p01–p11.jpg
├── README.md
└── deploy.sh           # 认证后一键创建仓库并开启 Pages
```

## 功能

- 响应式瀑布流画廊（手机 / 平板 / 桌面自适应）
- 按主题分类筛选：风景 / 自然 / 特写 / 光影 / 空间 / 静物
- 点击照片打开灯箱，支持上一张 / 下一张、键盘方向键、Esc 关闭
- 关于与页脚区块

## 部署到 GitHub Pages

### 方式一：已在本机登录 gh CLI

```bash
cd photo-site
git init && git add . && git commit -m "Photo portfolio site"
./deploy.sh photo-portfolio
```

脚本会创建公开仓库、推送代码，并开启 GitHub Pages，完成后输出站点地址：
`https://<用户名>.github.io/photo-portfolio/`

### 方式二：手动推送

```bash
git init && git add . && git commit -m "Photo portfolio site"
git branch -M main
git remote add origin git@github.com:<用户名>/<仓库名>.git
git push -u origin main
```

然后在仓库 **Settings → Pages** 中，将 **Source** 设为 `main` 分支、根目录 `/`，保存后等待几分钟即可访问。

## 替换作品

把新照片放入 `assets/photos/`，在 `index.html` 的 `.grid` 中按现有卡片格式复制一段 `<figure class="card">`，填写分类、标题与图片路径即可。
