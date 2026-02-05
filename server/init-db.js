const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    multipleStatements: true
  });

  const sqlFile = fs.readFileSync(path.join(__dirname, '../database/desa_digital.sql'), 'utf8');
  
  try {
    console.log('🔧 Initializing database...');
    await connection.query(sqlFile);
    console.log('✅ Database initialized successfully!');
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
  } finally {
    await connection.end();
  }
}

initializeDatabase();
