# 图书借阅管理系统 (Library Borrowing System)

基于 React + Node.js 的图书借阅管理 MVP 项目，支持管理员和读者两种角色。

## 技术栈

| 前端 | 后端 |
|------|------|
| React (Vite) | Node.js (Express) |
| Ant Design | Prisma ORM |
| Axios | SQLite |
| 日式设计风格 | JWT 认证 |

## 前置要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

## 项目结构

```
.
├── frontend/          # React 前端项目
│   ├── src/
│   └── package.json
├── backend/           # Express 后端项目
│   ├── src/
│   └── prisma/
└── README.md
```

## 初始化步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd Software process-12.23
```

### 2. 安装后端依赖

```bash
cd backend
npm install
```

### 3. 安装前端依赖

```bash
cd ../frontend
npm install
```

### 4. 配置数据库

进入后端目录，初始化数据库：

```bash
cd backend

# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate
```

> **注意**：首次运行 `prisma:migrate` 时，系统会提示你输入 `migration name`，输入任意名称（如 `init`）即可。

### 5. 初始化预置数据

```bash
npm run seed
```

此命令会自动创建：
- 管理员账号
- 读者类别（教师、学生）
- 存放位置

### 6. 启动开发服务器

**终端 1 - 启动后端**：

```bash
cd backend
npm run dev
```

后端服务运行在：`http://localhost:3000`

**终端 2 - 启动前端**：

```bash
cd frontend
npm run dev
```

前端服务运行在：`http://localhost:5173`

## 登录账号

### 管理员

| 字段 | 值 |
|------|-----|
| 用户名 | `admin` |
| 密码 | `admin123` |

### 读者

读者账号需自行注册，或在 Prisma Studio 中查看已创建的测试账号。

## 常用命令

### 后端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 (nodemon) |
| `npm run prisma:generate` | 生成 Prisma Client |
| `npm run prisma:migrate` | 运行数据库迁移 |
| `npm run prisma:studio` | 打开 Prisma Studio 可视化 |
| `npm run seed` | 初始化预置数据 |

### 前端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |

## API 文档

| 模块 | 基础路径 |
|------|----------|
| 认证 | `/api/auth/*` |
| 图书 | `/api/books/*` |
| 借阅 | `/api/borrows/*` |
| 读者 | `/api/readers/*` |

## 开发说明

- 后端使用 ES Module (`"type": "module"`)
- 数据库使用 SQLite，开发环境无需额外数据库服务
- 前后端分离，可独立运行和调试

## 许可证

MIT
