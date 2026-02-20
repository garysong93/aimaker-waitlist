# 完整设置指南

## 快速开始

### 步骤 1: 获取 Zeabur 数据库连接字符串

1. 登录 [Zeabur](https://zeabur.com) 控制台
2. 进入你的 PostgreSQL 服务页面
3. 找到 **Connection String** 或 **DATABASE_URL**
4. 复制完整的连接字符串（格式类似：`postgresql://postgres:postgres@xxx.zeabur.app:5432/postgres`）

### 步骤 2: 配置环境变量

在项目根目录的 `.env.local` 文件中设置：

```bash
DATABASE_URL=你的完整Zeabur连接字符串
```

**重要**：确保连接字符串中没有 `<service-host>` 占位符，必须是实际的地址。

### 步骤 3: 安装依赖

```bash
npm install
```

### 步骤 4: 初始化数据库表

```bash
npm run db:init
```

这个命令会：
- 连接到你的 Zeabur 数据库
- 创建 `waitlist` 表
- 创建必要的索引
- 验证表结构

### 步骤 5: 测试数据库连接

```bash
npm run db:test
```

这个命令会：
- 测试数据库连接
- 检查表是否存在
- 显示表结构和记录数

### 步骤 6: 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 测试 waitlist 功能。

## 故障排除

### 如果遇到 "DATABASE_URL 中包含占位符" 错误

检查 `.env.local` 文件，确保 `<service-host>` 已被替换为实际的 Zeabur 数据库地址。

### 如果遇到 "数据库连接失败" 错误

1. 检查连接字符串是否正确
2. 确认 Zeabur 数据库服务正在运行
3. 检查网络连接
4. 运行 `npm run db:test` 查看详细错误信息

### 如果遇到 "表不存在" 错误

运行 `npm run db:init` 来初始化数据库表。

## 可用命令

- `npm run dev` - 启动开发服务器
- `npm run db:test` - 测试数据库连接
- `npm run db:init` - 初始化数据库表
- `npm run build` - 构建生产版本
- `npm start` - 启动生产服务器
