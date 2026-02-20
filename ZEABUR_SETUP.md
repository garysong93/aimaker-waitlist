# Zeabur PostgreSQL 设置指南

## 1. 获取 Zeabur PostgreSQL 连接字符串

1. 登录 [Zeabur](https://zeabur.com) 控制台
2. 进入你的 PostgreSQL 服务页面
3. 在服务详情页面找到 **Connection String** 或 **DATABASE_URL**
4. 复制完整的连接字符串

连接字符串格式通常是：
```
postgresql://postgres:postgres@xxx.zeabur.app:5432/postgres
```

**重要**：Zeabur 会自动生成实际的 host 地址（如 `xxx.zeabur.app`），你需要复制完整的连接字符串，而不是模板。

## 2. 配置环境变量

在项目根目录的 `.env.local` 文件中添加：

```bash
DATABASE_URL=你的完整Zeabur连接字符串
```

例如：
```bash
DATABASE_URL=postgresql://postgres:postgres@your-service.zeabur.app:5432/postgres
```

## 3. 初始化数据库表

有两种方式初始化数据库：

### 方式 1: 使用 Zeabur 控制台的 SQL 编辑器
1. 在 Zeabur PostgreSQL 服务页面找到 SQL 编辑器
2. 执行 `sql/init.sql` 文件中的 SQL 语句

### 方式 2: 使用本地数据库客户端
1. 使用 pgAdmin、DBeaver 或命令行工具连接数据库
2. 执行 `sql/init.sql` 文件中的 SQL 语句

## 4. 安装依赖并运行

```bash
# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

访问 http://localhost:3000 测试 waitlist 功能。

## 5. 部署到 Zeabur（可选）

如果要将项目部署到 Zeabur：

1. 在 Zeabur 控制台创建新项目
2. 连接你的 GitHub 仓库
3. 在环境变量中添加 `DATABASE_URL`（Zeabur 会自动识别 PostgreSQL 服务并注入连接字符串）
4. 部署项目
