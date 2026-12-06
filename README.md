# F22 视觉联盟 · 摄影社区

一个开放的摄影作品分享社区：访客可按题材浏览专题系列；邮箱验证码登录后完善资料、上传作品，并可点赞、收藏、评论。

## 本地运行

纯静态前端，无需构建。直接用浏览器打开 `index.html`，或在目录下起一个静态服务：

```bash
cd f22
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080
```

## 当前版本说明（v1）

- **数据存储**：v1 使用浏览器 `localStorage` 持久化，开箱即跑；刷新后作品、点赞、收藏、评论仍保留。
- **验证码登录**：演示环境下，点击「获取验证码」后验证码会直接出现在页面提示中；接入后端后由服务端发送邮件，前端不接触验证码。
- **首批作品**：内置 11 张种子照片，按题材归入各板块；「大师致敬」板块为赏析文字占位，不转载原图。
- **未包含**：举报机制、后台审核流、关注/私信（按需求暂不做）。

## 功能清单

| 模块 | 已实现 |
|---|---|
| 浏览 | 首页专题入口、最新作品流、发现页题材筛选、排序（最新/点赞/收藏）、关键词搜索 |
| 作品详情 | 大图、作者、地点、标签、描述、点赞、收藏、评论、相关推荐 |
| 用户 | 邮箱验证码登录/注册、资料完善（昵称/手机/简介）、个人主页（作品/收藏） |
| 上传 | 选图（自动压缩到 1600px 内）、标题、题材、标签、地点、描述、发布 |

## 目录结构

```
f22/
├── index.html          # 入口页面
├── css/style.css       # 设计系统与组件样式
├── js/data.js          # 题材、种子作品、大师赏析数据
├── js/store.js         # 数据层（localStorage 实现，预留后端适配器）
├── js/app.js           # 路由、视图渲染、弹窗与交互
├── assets/photos/      # 种子图片
└── supabase/schema.sql # 后端数据表与权限参考 SQL
```

## 接入 Supabase（后续迁移）

`js/store.js` 已把数据操作收敛到独立模块，前端渲染层不直接读写存储。迁移步骤：

1. 在 Supabase 新建项目，执行 `supabase/schema.sql` 建表。
2. 开启 Auth 的邮箱 OTP（邮件验证码）。
3. 把 `store.js` 中各方法替换为 Supabase JS SDK / REST 调用：
   - `requestCode / verifyCode` → `supabase.auth.signInWithOtp` / `verifyOtp`
   - `addPost / getPosts / getPost` → `posts` 表读写
   - `toggleLike / toggleFav / addComment` → 对应关联表写入
4. 图片上传到 Supabase Storage，数据库存公开访问 URL。

## 部署到 GitHub Pages

仓库公开后，在仓库 Settings → Pages 选择分支根目录即可；本目录即站点根目录。
