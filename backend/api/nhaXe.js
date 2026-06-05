const express = require('express');
const sql = require('mssql');

module.exports = function nhaXeRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, sendError, requireRoles } = context;

  router.get('/nha-xe', requireRoles('Admin', 'Thu ngân'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          MaNhaXe,
          TenNhaXe,
          NULL AS DiaChiTruSo,
          SDT AS SoDienThoai,
          CongNo AS CongNoPhienBai
        FROM NhaXe
        ORDER BY TenNhaXe
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/nha-xe', requireRoles('Admin'), async (req, res) => {
    const { TenNhaXe, SoDienThoai, CongNoPhienBai } = req.body;

    if (!TenNhaXe) {
      return res.status(400).json({ success: false, error: 'Ten nha xe la bat buoc' });
    }

    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('TenNhaXe', sql.NVarChar(100), TenNhaXe)
        .input('SDT', sql.VarChar(15), SoDienThoai || '')
        .input('CongNo', sql.Decimal(18, 0), Number(CongNoPhienBai || 0))
        .query(`
          INSERT INTO NhaXe (TenNhaXe, SDT, CongNo)
          VALUES (@TenNhaXe, @SDT, @CongNo)
        `);
      res.json({ success: true, message: 'Them nha xe thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/nha-xe/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    const { TenNhaXe, SoDienThoai, CongNoPhienBai } = req.body;

    try {
      const dbPool = resolvePool();
      const result = await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(id))
        .input('TenNhaXe', sql.NVarChar(100), TenNhaXe)
        .input('SDT', sql.VarChar(15), SoDienThoai || '')
        .input('CongNo', sql.Decimal(18, 0), CongNoPhienBai !== undefined ? Number(CongNoPhienBai) : null)
        .query(`
          UPDATE NhaXe
          SET TenNhaXe = COALESCE(@TenNhaXe, TenNhaXe),
              SDT = COALESCE(@SDT, SDT),
              CongNo = COALESCE(@CongNo, CongNo)
          WHERE MaNhaXe = @MaNhaXe
        `);
      if (!result.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay nha xe can cap nhat');
      }
      res.json({ success: true, message: 'Cap nhat nha xe thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/nha-xe/:id/thanh-toan', requireRoles('Admin', 'Thu ngân'), async (req, res) => {
    const { id } = req.params;
    const { soTien } = req.body;

    if (!soTien || isNaN(soTien) || soTien <= 0) {
      return res.status(400).json({ success: false, error: 'So tien thanh toan khong hop le' });
    }

    try {
      const dbPool = resolvePool();
      const result = await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(id))
        .input('SoTien', sql.Decimal(18, 0), Number(soTien))
        .query(`
          UPDATE NhaXe
          SET CongNo = CASE
            WHEN (ISNULL(CongNo, 0) - @SoTien) < 0 THEN 0
            ELSE (ISNULL(CongNo, 0) - @SoTien)
          END
          WHERE MaNhaXe = @MaNhaXe
        `);
      if (!result.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay nha xe');
      }
      res.json({ success: true, message: 'Thanh toan cong no thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/nha-xe/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;

    try {
      const dbPool = resolvePool();
      const nhaXeResult = await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(id))
        .query('SELECT MaNhaXe, CongNo FROM NhaXe WHERE MaNhaXe = @MaNhaXe');
      const nhaXe = nhaXeResult.recordset?.[0];
      if (!nhaXe) {
        return sendError(res, 404, 'Khong tim thay nha xe can xoa');
      }
      if ((nhaXe.CongNo || 0) > 0) {
        return sendError(res, 402, 'Nha xe con cong no, vui long thanh toan truoc khi xoa');
      }

      const checkResult = await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(id))
        .query('SELECT COUNT(*) AS cnt FROM Xe WHERE MaNhaXe = @MaNhaXe');

      if (checkResult.recordset[0].cnt > 0) {
        return res.status(400).json({
          success: false,
          error: 'Khong the xoa nha xe vi con xe khach lien ket'
        });
      }

      const deleteResult = await dbPool
        .request()
        .input('MaNhaXe', sql.Int, Number(id))
        .query('DELETE FROM NhaXe WHERE MaNhaXe = @MaNhaXe');
      if (!deleteResult.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay nha xe can xoa');
      }
      res.json({ success: true, message: 'Xoa nha xe thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
