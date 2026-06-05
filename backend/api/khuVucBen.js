const express = require('express');
const sql = require('mssql');

module.exports = function khuVucBenRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, requireRoles } = context;

  router.get('/khu-vuc-ben', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          MaBai AS MaKhuVuc,
          TenBai AS TenKhuVuc,
          N'Bai do' AS LoaiKhuVuc,
          SucChua AS SucChuaToiDa,
          SoXeHienTai
        FROM BaiDo
        ORDER BY TenBai
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/khu-vuc-ben', requireRoles('Admin'), async (req, res) => {
    const { TenKhuVuc, LoaiKhuVuc, SucChuaToiDa, SoXeHienTai } = req.body;

    if (!TenKhuVuc || !SucChuaToiDa) {
      return res.status(400).json({
        success: false,
        error: 'Ten khu vuc va suc chua la bat buoc'
      });
    }

    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('TenBai', sql.NVarChar(30), TenKhuVuc)
        .input('SucChua', sql.Int, Number(SucChuaToiDa))
        .input('SoXeHienTai', sql.Int, Number(SoXeHienTai || 0))
        .query(`
          INSERT INTO BaiDo (TenBai, SucChua, SoXeHienTai)
          VALUES (@TenBai, @SucChua, @SoXeHienTai)
        `);
      res.json({ success: true, message: 'Them khu vuc ben thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/khu-vuc-ben/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    const { TenKhuVuc, LoaiKhuVuc, SucChuaToiDa, SoXeHienTai } = req.body;

    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('MaBai', sql.Int, Number(id))
        .input('TenBai', sql.NVarChar(30), TenKhuVuc)
        .input('SucChua', sql.Int, SucChuaToiDa !== undefined ? Number(SucChuaToiDa) : null)
        .input('SoXeHienTai', sql.Int, SoXeHienTai !== undefined ? Number(SoXeHienTai) : null)
        .query(`
          UPDATE BaiDo
          SET
            TenBai = COALESCE(@TenBai, TenBai),
            SucChua = COALESCE(@SucChua, SucChua),
            SoXeHienTai = COALESCE(@SoXeHienTai, SoXeHienTai)
          WHERE MaBai = @MaBai
        `);
      res.json({ success: true, message: 'Cap nhat khu vuc ben thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/khu-vuc-ben/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;

    try {
      const dbPool = resolvePool();
      const checkResult = await dbPool
        .request()
        .input('MaBai', sql.Int, Number(id))
        .query('SELECT COUNT(*) AS cnt FROM LichTrinh WHERE MaBai = @MaBai');

      if (checkResult.recordset?.[0]?.cnt > 0) {
        return res.status(400).json({
          success: false,
          error: 'Khong the xoa khu vuc vi dang duoc su dung trong lich trinh'
        });
      }

      await dbPool
        .request()
        .input('MaBai', sql.Int, Number(id))
        .query('DELETE FROM BaiDo WHERE MaBai = @MaBai');
      res.json({ success: true, message: 'Xoa khu vuc ben thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
