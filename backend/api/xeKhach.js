const express = require('express');
const sql = require('mssql');

module.exports = function xeKhachRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, sendError, requireRoles } = context;

  router.get('/xe-khach', requireRoles('Admin', 'Giám sát', 'Điều hành'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          x.BienSo AS MaXe,
          x.BienSo,
          x.MaNhaXe,
          nx.TenNhaXe,
          x.LoaiXe,
          x.SoGhe AS SoChoNgoi,
          x.SoGhe AS TrongTai,
          x.HanDangKiem,
          x.TrangThai AS TrangThaiXe,
          0 AS SoKhachChenhLech
        FROM Xe x
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        ORDER BY x.BienSo
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/xe-khach', requireRoles('Admin', 'Giám sát'), async (req, res) => {
    const { BienSo, MaNhaXe, SoChoNgoi, TrongTai, HanDangKiem, LoaiXe, TrangThaiXe } = req.body;

    if (!BienSo || !MaNhaXe) {
      return res.status(400).json({ success: false, error: 'Bien so va ma nha xe la bat buoc' });
    }

    try {
      const soGhe = Number(TrongTai || SoChoNgoi || 45);
      if (Number.isNaN(soGhe) || soGhe <= 0) {
        return res.status(400).json({ success: false, error: 'So cho ngoi/Trong tai khong hop le' });
      }

      const hanDangKiem = HanDangKiem || new Date().toISOString().slice(0, 10);
      const loaiXe = LoaiXe || 'Ghế ngồi';
      const trangThai = TrangThaiXe || 'Sẵn sàng';
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('BienSo', sql.VarChar(15), BienSo)
        .input('MaNhaXe', sql.Int, Number(MaNhaXe))
        .input('LoaiXe', sql.NVarChar(50), loaiXe)
        .input('SoGhe', sql.Int, soGhe)
        .input('HanDangKiem', sql.Date, hanDangKiem)
        .input('TrangThai', sql.NVarChar(30), trangThai)
        .query(`
          INSERT INTO Xe (BienSo, MaNhaXe, LoaiXe, SoGhe, HanDangKiem, TrangThai)
          VALUES (@BienSo, @MaNhaXe, @LoaiXe, @SoGhe, @HanDangKiem, @TrangThai)
        `);
      res.json({ success: true, message: 'Them xe khach thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/xe-khach/:id', requireRoles('Admin', 'Giám sát'), async (req, res) => {
    const { id } = req.params;
    const { BienSo, MaNhaXe, SoChoNgoi, TrongTai, HanDangKiem, LoaiXe, TrangThaiXe } = req.body;

    try {
      const soGhe = Number(TrongTai || SoChoNgoi || 45);
      if (!BienSo || !MaNhaXe) {
        return res.status(400).json({ success: false, error: 'Bien so va ma nha xe la bat buoc' });
      }
      if (Number.isNaN(soGhe) || soGhe <= 0) {
        return res.status(400).json({ success: false, error: 'So cho ngoi/Trong tai khong hop le' });
      }

      const hanDangKiem = HanDangKiem || null;
      const loaiXe = LoaiXe || 'Ghế ngồi';
      const trangThai = TrangThaiXe || 'Sẵn sàng';
      const dbPool = resolvePool();
      const result = await dbPool
        .request()
        .input('CurrentBienSo', sql.VarChar(15), id)
        .input('BienSo', sql.VarChar(15), BienSo)
        .input('MaNhaXe', sql.Int, Number(MaNhaXe))
        .input('LoaiXe', sql.NVarChar(50), loaiXe)
        .input('SoGhe', sql.Int, soGhe)
        .input('HanDangKiem', sql.Date, hanDangKiem)
        .input('TrangThai', sql.NVarChar(30), trangThai)
        .query(`
          UPDATE Xe
          SET BienSo = @BienSo,
              MaNhaXe = @MaNhaXe,
              LoaiXe = @LoaiXe,
              SoGhe = @SoGhe,
              HanDangKiem = @HanDangKiem,
              TrangThai = @TrangThai
          WHERE BienSo = @CurrentBienSo
        `);
      if (!result.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay xe khach can cap nhat');
      }
      res.json({ success: true, message: 'Cap nhat xe khach thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/xe-khach/:id', requireRoles('Admin', 'Giám sát'), async (req, res) => {
    const { id } = req.params;

    try {
      const dbPool = resolvePool();
      const checkResult = await dbPool
        .request()
        .input('BienSo', sql.VarChar(15), id)
        .query('SELECT COUNT(*) AS cnt FROM LichTrinh WHERE BienSo = @BienSo');

      if (checkResult.recordset?.[0]?.cnt > 0) {
        return res.status(400).json({
          success: false,
          error: 'Khong the xoa xe vi dang duoc su dung trong lich trinh'
        });
      }

      const result = await dbPool
        .request()
        .input('BienSo', sql.VarChar(15), id)
        .query('DELETE FROM Xe WHERE BienSo = @BienSo');
      if (!result.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay xe khach can xoa');
      }
      res.json({ success: true, message: 'Xoa xe khach thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
