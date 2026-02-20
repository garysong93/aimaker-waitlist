// 诊断数据库连接问题
require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const connectionString = process.env.DATABASE_URL;
console.log('连接字符串:', connectionString.replace(/:[^:@]+@/, ':****@'));
console.log('主机:', connectionString.match(/@([^:]+):/)?.[1]);
console.log('端口:', connectionString.match(/:(\d+)\//)?.[1]);
console.log('数据库:', connectionString.match(/\/([^?]+)/)?.[1]);
console.log('用户:', connectionString.match(/:\/\/([^:]+):/)?.[1]);
console.log('');

// 尝试使用 Client 而不是 Pool
async function testClient() {
  console.log('测试 1: 使用 Client，不使用 SSL');
  const client = new Client({
    host: 'cgk1.clusters.zeabur.com',
    port: 24196,
    database: 'zeabur',
    user: 'root',
    password: 'yL4bg5e38CxzWE76YkmasV2fi1F9U0XN',
    ssl: false,
  });

  try {
    await client.connect();
    console.log('✅ Client 连接成功！');
    const result = await client.query('SELECT version()');
    console.log('版本:', result.rows[0].version.substring(0, 50));
    await client.end();
    return true;
  } catch (error) {
    console.log('❌ Client 连接失败:', error.message);
    console.log('错误代码:', error.code);
    return false;
  }
}

// 尝试使用连接字符串
async function testConnectionString() {
  console.log('\n测试 2: 使用连接字符串，不使用 SSL');
  const client = new Client({
    connectionString: connectionString,
    ssl: false,
  });

  try {
    await client.connect();
    console.log('✅ 连接字符串方式成功！');
    await client.end();
    return true;
  } catch (error) {
    console.log('❌ 连接字符串方式失败:', error.message);
    console.log('错误代码:', error.code);
    return false;
  }
}

async function runDiagnostics() {
  const result1 = await testClient();
  const result2 = await testConnectionString();
  
  console.log('\n=== 诊断结果 ===');
  if (result1) {
    console.log('✅ 推荐使用 Client 方式，不使用 SSL');
  } else if (result2) {
    console.log('✅ 推荐使用连接字符串方式，不使用 SSL');
  } else {
    console.log('❌ 所有方式都失败');
  }
}

runDiagnostics();
