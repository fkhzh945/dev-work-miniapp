# 研发一站式平台小程序

基于uni-app框架开发的研发一站式平台小程序，主要功能包括登录、产品管理和项目管理。

## 项目结构

```
dev-work-miniapp/
├── api/              # API接口定义
│   ├── auth.js      # 认证相关接口
│   ├── product.js   # 产品管理接口
│   └── project.js   # 项目管理接口
├── pages/           # 页面文件
│   ├── login/       # 登录页面
│   ├── index/       # 首页
│   ├── product/     # 产品管理页面
│   └── project/     # 项目管理页面
├── utils/           # 工具函数
│   ├── request.js   # 请求封装
│   ├── auth.js      # 认证工具
│   └── index.js     # 通用工具
├── static/          # 静态资源
├── App.vue          # 应用入口
├── main.js          # 主入口文件
├── manifest.json    # 应用配置
└── pages.json       # 页面配置
```

## 功能特性

### 1. 登录功能
- 用户登录认证
- Token存储和管理
- 自动登录状态检查
- 测试账号：admin / admin123

### 2. 产品管理
- 产品列表查看（支持状态筛选）
- 产品详情查看
- 产品审批功能（通过/拒绝）
- 下拉刷新和上拉加载更多

### 3. 项目管理
- 项目列表查看（支持状态筛选）
- 项目详情查看
- 项目审批功能（通过/拒绝）
- 下拉刷新和上拉加载更多

## 技术栈

- uni-app 3.x
- Vue 3
- JavaScript

## 🚀 立即运行

**👉 最简单的方式：查看 [立即运行.md](./立即运行.md)**

**无需安装依赖，直接用微信开发者工具打开项目即可！**

### 快速步骤：
1. 下载并打开[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目：选择 `D:\project\dev-work-miniapp`
3. 在"详情" -> "本地设置"中，勾选"不校验合法域名"
4. 开始使用！

## 快速开始

**👉 详细快速开始指南请查看：[快速开始.md](./快速开始.md)**

### 环境要求
- Node.js 14+
- HBuilderX 或 微信开发者工具

### 安装依赖
```bash
npm install
```

### 运行项目
```bash
# 微信小程序
npm run dev:mp-weixin
```

或在HBuilderX中：
1. 打开项目
2. 运行 -> 运行到小程序模拟器 -> 微信开发者工具

### 配置说明

1. **API地址配置**
   - 修改 `utils/request.js` 中的 `BASE_URL` 为实际的后台接口地址
   - 默认地址：`http://localhost:8000/api/v1`

2. **小程序配置**
   - 在 `manifest.json` 中配置小程序appid
   - 在微信公众平台配置服务器域名

## API接口说明

### 认证接口
- `POST /auth/login` - 用户登录
- `GET /auth/me` - 获取当前用户信息
- `POST /auth/logout` - 退出登录

### 产品接口
- `GET /products` - 获取产品列表
- `GET /products/:id` - 获取产品详情
- `PUT /products/:id/approve` - 审批产品

### 项目接口
- `GET /projects` - 获取项目列表
- `GET /projects/:id` - 获取项目详情
- `PUT /projects/:id/approve` - 审批项目

## 注意事项

1. 确保后台接口服务已启动（http://localhost:8000）
2. 接口返回格式需要包含 `code`、`data`、`message` 字段
3. Token通过 `Authorization: Bearer {token}` 方式传递
4. 小程序需要在微信开发者工具中运行，并配置合法域名

## 测试账号

- 用户名：`admin`
- 密码：`admin123`

## 文档说明

- **[快速开始.md](./快速开始.md)** - 快速上手指南
- **[开发指南.md](./开发指南.md)** - 详细开发文档
- **[项目总结.md](./项目总结.md)** - 项目完成情况总结
- **[static/README.md](./static/README.md)** - TabBar图标说明

