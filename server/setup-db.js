// Setup database script
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    multipleStatements: true
});

async function setupDatabase() {
    let connection;
    try {
        connection = await pool.getConnection();
        
        console.log('📊 Menginisialisasi database...');
        
        // Drop and recreate database
        console.log('🗑️  Menghapus database yang ada...');
        await connection.query('DROP DATABASE IF EXISTS desa_digital');
        
        console.log('✨ Membuat database baru...');
        await connection.query('CREATE DATABASE desa_digital');
        
        // Read and execute SQL file
        const sqlFile = path.join(__dirname, '../database/desa_digital.sql');
        const sqlContent = fs.readFileSync(sqlFile, 'utf8');
        
        // Filter CREATE DATABASE statement since we already created it
        const sqlStatements = sqlContent
            .split(';')
            .filter(statement => !statement.trim().startsWith('CREATE DATABASE'))
            .filter(statement => statement.trim().length > 0)
            .map(statement => statement.trim() + ';');
        
        for (const statement of sqlStatements) {
            try {
                await connection.query(statement);
            } catch (e) {
                // Ignore warnings or duplicate key errors
                if (!e.message.includes('ER_DUP_ENTRY')) {
                    console.log('Query:', statement.substring(0, 50) + '...');
                }
            }
        }
        
        console.log('✅ Database berhasil diinisialisasi!');
        console.log('📋 Database desa_digital sudah siap dengan data default');
        console.log('\n🔑 Akun default:');
        console.log('   Username: kepala');
        console.log('   Password: password123');
        console.log('   Role: Kepala Desa');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) connection.release();
        await pool.end();
    }
}

setupDatabase();
