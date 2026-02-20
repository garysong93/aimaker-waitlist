import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL 环境变量未设置');
}

if (process.env.DATABASE_URL.includes('<service-host>')) {
  throw new Error('DATABASE_URL 中包含占位符 <service-host>，请替换为实际的 Zeabur 数据库地址');
}

// Zeabur 数据库连接配置
// 根据测试，使用 ssl: false 可以成功连接
const connectionString = process.env.DATABASE_URL;

// 解析连接字符串获取配置
const url = new URL(connectionString.replace('postgresql://', 'http://'));

const pool = new Pool({
  host: url.hostname,
  port: parseInt(url.port),
  database: url.pathname.slice(1), // 去掉开头的 /
  user: url.username,
  password: url.password,
  // Zeabur 数据库：不使用 SSL
  ssl: false,
  connectionTimeoutMillis: 10000,
  // 连接池配置
  max: 10, // 最大连接数
  idleTimeoutMillis: 30000,
  keepAlive: true,
});

export default pool;
