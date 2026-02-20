// 简单测试连接
require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const connectionString = process.env.DATABASE_URL;
console.log('测试连接:', connectionString.replace(/:[^:@]+@/, ':****@'));

// 解析连接字符串
const url = new URL(connectionString.replace('postgresql://', 'http://'));
const config = {
  host: url.hostname,
  port: parseInt(url.port),
  database: url.pathname.slice(1), // 去掉开头的 /
  user: url.username,
  password: url.password,
};

console.log('配置:', { ...config, password: '****' });

// 测试不同的 SSL 配置
const configs = [
  { name: '不使用 SSL', ssl: false },
  { name: 'SSL 不验证', ssl: { rejectUnauthorized: false } },
  { name: 'SSL 允许自签名', ssl: { rejectUnauthorized: false, require: true } },
];

async function testConfig(configName, sslConfig) {
  console.log(`\n测试: ${configName}`);
  const client = new Client({
    ...config,
    ssl: sslConfig,
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    const result = await client.query('SELECT NOW()');
    console.log(`✅ 成功! 服务器时间: ${result.rows[0].now}`);
    await client.end();
    return true;
  } catch (error) {
    console.log(`❌ 失败: ${error.message}`);
    if (error.code) console.log(`   错误代码: ${error.code}`);
    return false;
  }
}

async function runTests() {
  for (const { name, ssl } of configs) {
    const success = await testConfig(name, ssl);
    if (success) {
      console.log(`\n✅ 找到可用配置: ${name}`);
      return { success: true, ssl };
    }
  }
  console.log('\n❌ 所有配置都失败');
  return { success: false };
}

runTests().then(result => {
  if (result.success) {
    console.log('\n推荐的 SSL 配置:', result.ssl === false ? 'ssl: false' : JSON.stringify(result.ssl, null, 2));
  }
  process.exit(result.success ? 0 : 1);
});
