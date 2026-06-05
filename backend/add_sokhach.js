const sql = require('mssql');
const config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'QLDieuHanhBenXeMienDong',
  authentication: { type: 'default', options: { userName: process.env.DB_USER || 'app', password: process.env.DB_PASSWORD || '123' } },
  options: { encrypt: true, trustServerCertificate: true }
};
sql.connect(config).then(pool => {
  return pool.request().query("ALTER TABLE LichTrinhXe ADD SoKhach INT NULL DEFAULT 0;");
}).then(res => {
  console.log('Added SoKhach');
}).catch(console.error).finally(() => process.exit(0));
