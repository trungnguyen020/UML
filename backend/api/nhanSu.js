const express = require('express');
const sql = require('mssql');

module.exports = function nhanSuRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, requireRoles } = context;

  router.get('/nhan-su', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          tx.MaTX AS MaNS,
          tx.MaNhaXe,
          tx.HoTen,
          tx.VaiTro,
          NULL AS LoaiBangLai,
          tx.SDT AS SoDienThoai,
          nx.TenNhaXe
        FROM TaiXe tx
        LEFT JOIN NhaXe nx ON tx.MaNhaXe = nx.MaNhaXe
        ORDER BY tx.MaNhaXe, tx.VaiTro, tx.HoTen
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/tai-xe', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          MaTX AS MaNS,
          MaNhaXe,
          HoTen,
          VaiTro,
          NULL AS LoaiBangLai,
          SDT AS SoDienThoai
        FROM TaiXe
        WHERE VaiTro = N'Tài xế'
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/phu-xe', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          MaTX AS MaNS,
          MaNhaXe,
          HoTen,
          VaiTro,
          NULL AS LoaiBangLai,
          SDT AS SoDienThoai
        FROM TaiXe
        WHERE VaiTro = N'Phụ xe'
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/nhan-su', requireRoles('Admin'), async (req, res) => {
    const { MaNhaXe, HoTen, LoaiBangLai, VaiTro, SoDienThoai } = req.body;
    if (!MaNhaXe || !HoTen || !VaiTro) {
      return res.status(400).json({ success: false, error: 'Thieu thong tin bat buoc' });
    }
    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(MaNhaXe))
        .input('HoTen', sql.NVarChar(50), HoTen)
        .input('VaiTro', sql.NVarChar(20), VaiTro)
        .input('SDT', sql.VarChar(15), SoDienThoai || '')
        .query(`
          INSERT INTO TaiXe (MaNhaXe, HoTen, VaiTro, SDT)
          VALUES (@MaNhaXe, @HoTen, @VaiTro, @SDT)
        `);
      res.json({ success: true, message: 'Them nhan su thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/nhan-su/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    const { MaNhaXe, HoTen, LoaiBangLai, VaiTro, SoDienThoai } = req.body;
    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('MaTX', sql.Int, Number(id))
        .input('MaNhaXe', sql.Int, Number(MaNhaXe))
        .input('HoTen', sql.NVarChar(50), HoTen)
        .input('VaiTro', sql.NVarChar(20), VaiTro)
        .input('SDT', sql.VarChar(15), SoDienThoai || '')
        .query(`
          UPDATE TaiXe
          SET
            MaNhaXe = @MaNhaXe,
            HoTen = @HoTen,
            VaiTro = @VaiTro,
            SDT = @SDT
          WHERE MaTX = @MaTX
        `);
      res.json({ success: true, message: 'Cap nhat nhan su thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/nhan-su/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    try {
      const dbPool = resolvePool();
      const checkInLichTrinh = await dbPool
        .request()
        .input('MaTX', sql.Int, Number(id))
        .query('SELECT COUNT(*) AS cnt FROM LichTrinh WHERE TaiXe = @MaTX OR PhuXe = @MaTX');

      if (checkInLichTrinh.recordset?.[0]?.cnt > 0) {
        return res.status(400).json({
          success: false,
          error: 'Khong the xoa nhan su vi dang duoc su dung trong lich trinh'
        });
      }

      await dbPool
        .request()
        .input('MaTX', sql.Int, Number(id))
        .query('DELETE FROM TaiXe WHERE MaTX = @MaTX');
      res.json({ success: true, message: 'Xoa nhan su thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
