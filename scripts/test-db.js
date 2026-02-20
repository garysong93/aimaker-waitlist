// 测试数据库连接的脚本
require('dotenv').config({ path: '.env.local' });

const { Pool } = require('pg');

async function testConnection() {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.error('❌ 错误: DATABASE_URL 环境变量未设置');
    console.log('请在 .env.local 文件中设置 DATABASE_URL');
    process.exit(1);
  }

  if (connectionString.includes('<service-host>')) {
    console.error('❌ 错误: DATABASE_URL 中包含占位符 <service-host>');
    console.log('请将 <service-host> 替换为实际的 Zeabur 数据库地址');
    process.exit(1);
  }

  console.log('🔗 正在测试数据库连接...');
  console.log('连接字符串:', connectionString.replace(/:[^:@]+@/, ':****@')); // 隐藏密码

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
    max: 10,
    idleTimeoutMillis: 30000,
    keepAlive: true,
  });

  try {
    // 测试连接
    const client = await pool.connect();
    console.log('✅ 数据库连接成功！');

    // 检查表是否存在
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'waitlist'
      );
    `);

    if (tableCheck.rows[0].exists) {
      console.log('✅ waitlist 表已存在');
      
      // 检查表结构
      const columns = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'waitlist'
        ORDER BY ordinal_position;
      `);
      
      console.log('📋 表结构:');
      columns.rows.forEach(col => {
        console.log(`   - ${col.column_name} (${col.data_type})`);
      });

      // 统计记录数
      const count = await client.query('SELECT COUNT(*) FROM waitlist');
      console.log(`📊 当前记录数: ${count.rows[0].count}`);
    } else {
      console.log('⚠️  waitlist 表不存在');
      console.log('请执行 sql/init.sql 中的 SQL 语句来创建表');
    }

    client.release();
    await pool.end();
    console.log('\n✅ 所有检查完成！');
  } catch (error) {
    console.error('❌ 数据库连接失败:');
    console.error(error.message);
    if (error.code === 'ENOTFOUND') {
      console.error('\n💡 提示: 无法解析主机名，请检查 DATABASE_URL 中的 host 地址是否正确');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 提示: 连接被拒绝，请检查端口号和防火墙设置');
    } else if (error.message.includes('password authentication failed')) {
      console.error('\n💡 提示: 密码认证失败，请检查用户名和密码');
    }
    process.exit(1);
  }
}

testConnection();
