// 使用 psql 命令行工具初始化数据库
require('dotenv').config({ path: '.env.local' });
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ 错误: DATABASE_URL 环境变量未设置');
  process.exit(1);
}

// 解析连接字符串
const match = connectionString.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
if (!match) {
  console.error('❌ 错误: 无法解析连接字符串');
  process.exit(1);
}

const [, user, password, host, port, database] = match;

console.log('🔗 正在使用 psql 连接数据库...');
console.log(`主机: ${host}:${port}`);
console.log(`数据库: ${database}`);
console.log(`用户: ${user}\n`);

// 读取 SQL 文件
const sqlPath = path.join(__dirname, '..', 'sql', 'init.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

// 将 SQL 写入临时文件
const tempSqlPath = path.join(__dirname, 'temp_init.sql');
fs.writeFileSync(tempSqlPath, sql);

try {
  // 使用 psql 执行 SQL
  const command = `PGPASSWORD='${password}' psql -h ${host} -p ${port} -U ${user} -d ${database} -f ${tempSqlPath}`;
  
  console.log('📝 正在执行 SQL 初始化脚本...');
  execSync(command, { stdio: 'inherit' });
  
  console.log('\n✅ 数据库表创建成功！\n');
  
  // 验证表结构
  const verifyCommand = `PGPASSWORD='${password}' psql -h ${host} -p ${port} -U ${user} -d ${database} -c "\\d waitlist"`;
  console.log('📋 验证表结构:');
  execSync(verifyCommand, { stdio: 'inherit' });
  
  // 清理临时文件
  fs.unlinkSync(tempSqlPath);
  
  console.log('\n✅ 数据库初始化完成！');
} catch (error) {
  // 清理临时文件
  if (fs.existsSync(tempSqlPath)) {
    fs.unlinkSync(tempSqlPath);
  }
  
  console.error('\n❌ 数据库初始化失败:');
  console.error(error.message);
  process.exit(1);
}
