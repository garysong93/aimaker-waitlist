# 手动设置数据库

由于自动连接脚本遇到问题，请按照以下步骤手动设置数据库：

## 方法 1: 在 Zeabur 控制台执行 SQL

1. 登录 [Zeabur](https://zeabur.com) 控制台
2. 进入你的 PostgreSQL 服务页面
3. 找到 **SQL Editor** 或 **Query** 功能
4. 复制以下 SQL 并执行：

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

## 方法 2: 使用本地 psql 客户端

如果你有 psql 客户端，可以运行：

```bash
PGPASSWORD='yL4bg5e38CxzWE76YkmasV2fi1F9U0XN' psql -h cgk1.clusters.zeabur.com -p 24196 -U root -d zeabur
```

然后在 psql 中执行上面的 SQL 语句。

## 验证表是否创建成功

执行以下 SQL 验证：

```sql
\d waitlist
```

或者：

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'waitlist';
```

## 测试 API

表创建成功后，运行：

```bash
npm run dev
```

然后访问 http://localhost:3000 测试 waitlist 功能。
