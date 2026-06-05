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

  const t1 = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='NhanSuNhaXe' ORDER BY ORDINAL_POSITION");
  console.log('NhanSuNhaXe columns:');
  console.table(t1.recordset);

  const t2 = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='LichTrinhXe' ORDER BY ORDINAL_POSITION");
  console.log('LichTrinhXe columns:');
  console.table(t2.recordset);

  await pool.close();
})().catch(e => {
  console.error(e);
  process.exit(1);
});
