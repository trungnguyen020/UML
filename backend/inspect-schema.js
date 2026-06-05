const sql = require('mssql');
require('dotenv').config();

const cfg = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'QLDieuHanhBenXeMienDong',
  authentication: {
    type: 'default',
    options: {
      userName: process.env.DB_USER || 'app',
      password: process.env.DB_PASSWORD || '123'
    }
  },
  options: { encrypt: true, trustServerCertificate: true }
};

(async () => {
  const pool = await sql.connect(cfg);

  const tables = await pool.request().query("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME");
  console.log('TABLES');
  console.log(tables.recordset.map((x) => x.TABLE_NAME).join('\n'));

  const xeKhachCols = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'XeKhach' ORDER BY ORDINAL_POSITION");
  console.log('\nXeKhach columns');
  console.table(xeKhachCols.recordset);

  const tuyenXeCols = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'TuyenXe' ORDER BY ORDINAL_POSITION");
  console.log('\nTuyenXe columns');
  console.table(tuyenXeCols.recordset);

  await pool.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
