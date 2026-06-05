const express = require('express');
const sql = require('mssql');
const cors = require('cors');
require('dotenv').config();
const { createApiRouter } = require('./api');

const app = express();
const PORT = process.env.PORT || 5001;

const STATUS_MESSAGES = {
  401: 'Khong duoc uy quyen. Vui long dang nhap lai',
  402: 'Yeu cau thanh toan truoc khi tiep tuc',
  404: 'Endpoint khong ton tai',
  502: 'May chu trung gian loi',
  503: 'Dich vu tam thoi khong kha dung',
  500: 'Loi may chu noi bo'
};

const sendError = (res, statusCode, customMessage, details) => {
  res.status(statusCode).json({
    success: false,
    statusCode,
    error: customMessage || STATUS_MESSAGES[statusCode] || STATUS_MESSAGES[500],
    details: details || null
  });
};

// Middleware
app.use(cors());
app.use(express.json());

// SQL Server Configuration
const sqlConfig = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'QLDieuHanhBenXeMienDong',
  authentication: {
    type: 'default',
    options: {
      userName: process.env.DB_USER || 'app',
      password: process.env.DB_PASSWORD || '123'
    }
  },
  options: {
    encrypt: true,
    trustServerCertificate: true,
    connectionTimeout: 30000,
    requestTimeout: 30000
  }
};

let pool;

// Database Connection
async function initializeDatabase() {
  try {
    pool = new sql.ConnectionPool(sqlConfig);
    await pool.connect();
    console.log('✓ Kết nối SQL Server thành công');
  } catch (error) {
    console.error('✗ Lỗi kết nối SQL Server:', error);
    process.exit(1);
  }
}

// Helper function to execute queries
const executeQuery = async (query, params = []) => {
  try {
    const request = pool.request();
    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });
    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error('Lỗi thực thi query:', error);
    throw error;
  }
};

app.use('/api', createApiRouter({
  getPool: () => pool,
  executeQuery
}));

// 404 Handler
app.use((req, res) => {
  sendError(res, 404);
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Lỗi Server:', err);
  const statusCode = err?.statusCode || 500;
  sendError(res, statusCode, err?.message);
});

// Start Server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`\n🚀 Server đang chạy tại http://localhost:${PORT}`);
      console.log(`📊 Database: QLDieuHanhBenXeMienDong`);
      console.log(`✓ Tất cả endpoints sẵn sàng\n`);
    });
  } catch (error) {
    console.error('Lỗi khởi động server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('exit', async () => {
  if (pool) {
    await pool.close();
    console.log('\n✓ Đã đóng kết nối database');
  }
});

startServer();
