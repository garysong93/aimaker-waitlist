// 测试不同的连接配置
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

console.log('测试连接配置...\n');

// 测试 1: 不使用 SSL
async function test1() {
  console.log('测试 1: 不使用 SSL');
  const pool = new Pool({
    connectionString: connectionString,
    ssl: false,
  });
  
  try {
    const client = await pool.connect();
    console.log('✅ 成功（不使用 SSL）');
    client.release();
    await pool.end();
    return true;
  } catch (error) {
    console.log('❌ 失败:', error.message);
    await pool.end();
    return false;
  }
}

// 测试 2: 使用 SSL，不验证证书
async function test2() {
  console.log('\n测试 2: 使用 SSL，不验证证书');
  const pool = new Pool({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false },
  });
  
  try {
    const client = await pool.connect();
    console.log('✅ 成功（SSL，不验证证书）');
    client.release();
    await pool.end();
    return true;
  } catch (error) {
    console.log('❌ 失败:', error.message);
    await pool.end();
    return false;
  }
}

// 测试 3: 在连接字符串中添加 sslmode
async function test3() {
  console.log('\n测试 3: 连接字符串中添加 sslmode=require');
  const connStr = connectionString + (connectionString.includes('?') ? '&' : '?') + 'sslmode=require';
  const pool = new Pool({
    connectionString: connStr,
    ssl: { rejectUnauthorized: false },
  });
  
  try {
    const client = await pool.connect();
    console.log('✅ 成功（sslmode=require）');
    client.release();
    await pool.end();
    return true;
  } catch (error) {
    console.log('❌ 失败:', error.message);
    await pool.end();
    return false;
  }
}

async function runTests() {
  const results = await Promise.all([test1(), test2(), test3()]);
  console.log('\n=== 测试结果 ===');
  if (results[0]) {
    console.log('✅ 推荐配置: 不使用 SSL');
  } else if (results[1]) {
    console.log('✅ 推荐配置: 使用 SSL，不验证证书');
  } else if (results[2]) {
    console.log('✅ 推荐配置: 连接字符串中添加 sslmode=require');
  } else {
    console.log('❌ 所有配置都失败，请检查连接字符串和网络');
  }
}

runTests();
