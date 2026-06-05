// test-connection.js
const sql = require('mssql');

const config = {
    server: 'localhost',
    database: 'QLDieuHanhBenXeMienDong',
    authentication: {
        type: 'default',
        options: {
            userName: 'app',
            password: '123'
        }
    },
    options: {
        trustServerCertificate: true,
        encrypt: true,
        connectionTimeout: 30000,
        requestTimeout: 30000,
    }
};

async function test() {
    try {
        console.log('Đang thử kết nối...');
        const pool = await sql.connect(config);
        console.log('✅ KẾT NỐI THÀNH CÔNG!');
        
        const result = await pool.request().query('SELECT DB_NAME() AS DB');
        console.log('Database hiện tại:', result.recordset[0].DB);
        
        await pool.close();
    } catch (err) {
        console.error('❌ LỖI:', err.message);
    }
}

test();