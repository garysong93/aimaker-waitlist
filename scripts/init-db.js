// 初始化数据库表的脚本
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

async function initDatabase() {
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

  console.log('🔗 正在连接数据库...');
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
    const client = await pool.connect();
    console.log('✅ 数据库连接成功！\n');

    // 读取 SQL 文件
    const sqlPath = path.join(__dirname, '..', 'sql', 'init.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('📝 正在执行 SQL 初始化脚本...');
    
    // 执行 SQL
    await client.query(sql);
    
    console.log('✅ 数据库表创建成功！\n');

    // 验证表结构
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'waitlist'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 waitlist 表结构:');
    columns.rows.forEach(col => {
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      console.log(`   - ${col.column_name} (${col.data_type}) ${nullable}`);
    });

    // 检查索引
    const indexes = await client.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE tablename = 'waitlist';
    `);
    
    console.log('\n📊 索引:');
    indexes.rows.forEach(idx => {
      console.log(`   - ${idx.indexname}`);
    });

    client.release();
    await pool.end();
    console.log('\n✅ 数据库初始化完成！');
  } catch (error) {
    console.error('❌ 数据库初始化失败:');
    console.error(error.message);
    
    if (error.message.includes('already exists')) {
      console.log('\n💡 提示: 表或索引已存在，这是正常的');
    } else {
      process.exit(1);
    }
  }
}

initDatabase();
