// 测试 Pool 连接
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
const url = new URL(connectionString.replace('postgresql://', 'http://'));

const pool = new Pool({
  host: url.hostname,
  port: parseInt(url.port),
  database: url.pathname.slice(1),
  user: url.username,
  password: url.password,
  ssl: false,
  connectionTimeoutMillis: 10000,
  max: 10,
  idleTimeoutMillis: 30000,
  keepAlive: true,
});

async function testPool() {
  try {
    console.log('测试 Pool 连接...');
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ Pool 连接成功! 服务器时间:', result.rows[0].now);
    client.release();
    
    // 测试查询 waitlist 表
    try {
      const tableCheck = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'waitlist'
        );
      `);
      
      if (tableCheck.rows[0].exists) {
        console.log('✅ waitlist 表已存在');
      } else {
        console.log('⚠️  waitlist 表不存在，需要创建');
      }
    } catch (error) {
      console.log('查询表时出错:', error.message);
    }
    
    await pool.end();
    console.log('✅ 所有测试通过！');
  } catch (error) {
    console.error('❌ Pool 连接失败:', error.message);
    await pool.end();
    process.exit(1);
  }
}

testPool();
