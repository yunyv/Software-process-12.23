# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

图书借阅管理系统 (Library Borrowing System) - MVP项目，前后端分离架构。

**技术栈：**
- **前端**：React (Vite) + Ant Design + Axios + 日式设计风格
- **后端**：Node.js (Express) + Prisma ORM + SQLite
- **认证**：JWT (管理员和读者双角色)

## 常用命令

### 前端 (frontend/)
```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
```

### 后端 (backend/)
```bash
npm run dev          # 启动开发服务器 (nodemon)
npm run prisma:generate    # 生成 Prisma Client
npm run prisma:migrate     # 运行数据库迁移
npm run prisma:studio      # 打开 Prisma Studio 数据库可视化
npm run seed               # 初始化预置数据（管理员、读者类别、存放位置）
```

**启动顺序**：先运行 `npm run prisma:migrate` 和 `npm run seed`，再启动前后端。

## 项目结构

### 后端架构 (backend/src/)
```
├── controllers/     # 控制器（处理请求参数和响应）
├── middlewares/     # 认证、权限中间件
├── routes/          # 路由定义
├── services/        # 核心业务逻辑（借阅事务在此）
├── utils/           # 工具函数
├── app.js           # Express 应用配置
└── server.js        # 入口文件
```

### 前端架构 (frontend/src/)
```
├── api/            # Axios 请求封装
├── assets/styles/  # 日式风格全局样式
├── components/     # 公共组件
├── contexts/       # AuthContext (认证状态管理)
├── pages/          # 页面组件
│   ├── admin/      # 管理员页面
│   ├── reader/     # 读者页面
│   └── auth/       # 登录注册
├── router/         # 路由配置
└── theme/          # Ant Design 主题配置
```

## 核心业务逻辑

### 借阅事务 (backend/src/services/borrowService.js)
- **借书**：超期检查 → 罚款检查 → 限额检查 → 创建借阅记录
- **还书**：计算超期 → 自动生成罚款记录
- **续借**：次数检查 → 更新应还日期

### 数据库模型 (backend/prisma/schema.prisma)
- **Book/BookCopy**：图书信息和实体副本
- **ReaderCategory**：借阅权限配置（天数/数量/续借次数/罚款）
- **Reader**：读者信息
- **Admin**：管理员
- **Location**：存放位置
- **BorrowRecord**：借阅记录（核心事务表）

## 预置数据

初始化后自动创建：
- 管理员账号：`admin` / `admin123`
- 读者类别：教师、学生
- 存放位置：A-01-01 等

## API 路由

| 模块 | 基础路径 |
|------|----------|
| 认证 | `/api/auth/*` |
| 图书 | `/api/books/*` |
| 借阅 | `/api/borrows/*` |
| 读者 | `/api/readers/*` |

## 开发注意事项

- 后端使用 ES Module (`"type": "module"`)
- 前端使用 Vite + React 18
- 数据库使用 SQLite，开发环境无需额外数据库服务
