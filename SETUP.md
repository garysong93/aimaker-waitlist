# 设置指南

## 1. 获取 Postgres Circle 数据库连接信息

1. 登录 [Postgres Circle](https://circle.tech/) 控制台
2. 创建新数据库（如果还没有）
3. 在数据库详情页面找到连接字符串（Connection String）
   - 格式类似：`postgresql://username:password@host:port/database?sslmode=require`

## 2. 初始化数据库表

在 Postgres Circle 的 SQL 编辑器中执行以下 SQL（或使用数据库客户端连接后执行）：

```sql
-- 创建 waitlist 表
CREATE TABLE IF NOT EXISTS waitlist (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at);
```

或者直接执行 `sql/init.sql` 文件中的内容。

## 3. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
```

**重要**：将上面的连接字符串替换为你的实际 Postgres Circle 数据库连接字符串。

## 4. 安装依赖并运行

```bash
# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

访问 http://localhost:3000 测试 waitlist 功能。
