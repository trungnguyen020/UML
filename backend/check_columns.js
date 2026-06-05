const sql = require('mssql');
const config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'QLDieuHanhBenXeMienDong',
  authentication: { type: 'default', options: { userName: process.env.DB_USER || 'app', password: process.env.DB_PASSWORD || '123' } },
  options: { encrypt: true, trustServerCertificate: true }
};
sql.connect(config).then(pool => {
  return pool.request().query("SELECT TOP 1 * FROM LichTrinhXe");
}).then(res => {
  console.log('LichTrinhXe columns:', Object.keys(res.recordset[0] || {}));
}).catch(console.error).finally(() => process.exit(0));
