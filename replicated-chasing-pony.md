# 图书借阅管理系统 - MVP实施计划

## 技术栈
- **前端**：React (Vite) + Ant Design + Axios + 日式设计风格
- **后端**：Node.js (Express) + Prisma ORM + SQLite
- **架构**：前后端分离，RESTful API

---

## 一、项目目录结构

```
d:/Code/University assignments/Software process-12.23/
├── frontend/                  # 前端项目
│   ├── src/
│   │   ├── api/               # API请求封装
│   │   ├── assets/styles/     # 日式风格全局样式
│   │   ├── components/        # 公共组件
│   │   ├── contexts/          # AuthContext
│   │   ├── pages/             # 页面
│   │   │   ├── admin/         # 管理员页面
│   │   │   ├── reader/        # 读者页面
│   │   │   └── auth/          # 登录注册
│   │   └── router/            # 路由配置
│   └── ...
├── backend/                   # 后端项目
│   ├── src/
│   │   ├── controllers/       # 控制器
│   │   ├── middlewares/       # 认证、权限中间件
│   │   ├── routes/            # 路由
│   │   └── services/          # 核心业务逻辑
│   ├── prisma/
│   │   └── schema.prisma      # 数据库模型
│   └── ...
└── doc/
    └── prd.md                 # 需求文档
```

---

## 二、数据库设计（7张表）

### 核心表结构

1. **Books** - 图书信息（ISBN、书名、作者、分类等）
2. **BookCopies** - 图书副本（条形码、状态、位置）
3. **ReaderCategories** - 读者类别（借阅天数/数量/续借次数配置）
4. **Readers** - 读者信息（卡号、姓名、关联类别）
5. **Locations** - 存放位置
6. **Admins** - 管理员
7. **BorrowRecords** - 借阅记录（借出/归还/罚款状态）

---

## 三、核心API接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 管理员登录 |
| POST | /api/auth/reader-login | 读者登录 |
| GET | /api/books/search | 图书搜索 |
| POST | /api/borrows | 借书（核心） |
| POST | /api/borrows/return | 还书（核心） |
| POST | /api/borrows/:id/renew | 续借 |
| GET | /api/readers/:id/status | 读者借阅状态检查 |

---

## 四、开发阶段

### Phase 1：项目初始化
- 初始化Vite + Express项目
- 配置Prisma + SQLite
- 集成Ant Design，配置日式主题色
- 配置路由和Axios

### Phase 2：基础数据与认证
- 创建预置数据（管理员、读者类别、存放位置）
- 实现管理员/读者JWT认证
- 权限控制（页面隔离）

### Phase 3：基础信息维护
- 图书CRUD + 副本管理
- 读者CRUD
- 读者类别/位置管理

### Phase 4：核心借阅事务（最重要）
- **借书**：超期检查 → 罚款检查 → 限额检查 → 创建记录
- **还书**：计算超期 → 自动生成罚款记录
- **续借**：次数检查 → 更新应还日期
- 借阅记录查询

### Phase 5：查询与统计
- 图书搜索（多条件模糊搜索）
- 读者状态查询
- 概览统计 + 图表

### Phase 6：优化与测试
- 样式细节调整
- 错误处理完善
- 核心功能测试

---

## 五、关键文件

| 文件 | 说明 |
|------|------|
| `backend/prisma/schema.prisma` | 数据库模型定义 |
| `backend/src/services/borrowService.js` | 借阅核心业务逻辑 |
| `frontend/src/pages/admin/BorrowPage.jsx` | 借阅事务页面 |
| `frontend/src/assets/styles/index.css` | 日式风格样式 |

---

## 六、预置数据

系统初始化时自动创建：
- 管理员账号（admin/admin123）
- 读者类别（教师、学生）
- 存放位置（A-01-01等）
