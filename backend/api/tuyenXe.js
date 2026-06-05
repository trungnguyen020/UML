const express = require('express');
const sql = require('mssql');

module.exports = function tuyenXeRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, sendError, requireRoles } = context;

  router.get('/tuyen-xe', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          Tuyen AS MaTuyen,
          Tuyen AS TenTuyen,
          CASE
            WHEN CHARINDEX('-', Tuyen) > 0 THEN LEFT(Tuyen, CHARINDEX('-', Tuyen) - 1)
            ELSE Tuyen
          END AS DiemDi,
          CASE
            WHEN CHARINDEX('-', Tuyen) > 0 THEN SUBSTRING(Tuyen, CHARINDEX('-', Tuyen) + 1, LEN(Tuyen))
            ELSE NULL
          END AS DiemDen,
          Tuyen AS HanhTrinhNgan,
          CAST(1 AS BIT) AS TrangThaiHoatDong
        FROM LichTrinh
        GROUP BY Tuyen
        ORDER BY Tuyen
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/tuyen-xe', requireRoles('Admin'), async (req, res) => {
    const { MaTuyen, TenTuyen } = req.body;

    try {
      const maTuyen = String(MaTuyen || TenTuyen || '').trim();
      if (!maTuyen) {
        return res.status(400).json({ success: false, error: 'Ma tuyen va ten tuyen la bat buoc' });
      }

      const dbPool = resolvePool();
      const exists = await dbPool
        .request()
        .input('MaTuyen', sql.NVarChar(50), maTuyen)
        .query('SELECT TOP 1 Tuyen FROM LichTrinh WHERE Tuyen = @MaTuyen');

      if (exists.recordset?.length) {
        return res.status(400).json({ success: false, error: 'Tuyen da ton tai trong lich trinh' });
      }

      return res.status(400).json({
        success: false,
        error: 'CSDL hien tai khong co bang TuyenXe rieng. Hay tao lich trinh moi de phat sinh tuyen.'
      });

    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/tuyen-xe/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    const { TenTuyen } = req.body;

    try {
      if (!TenTuyen) {
        return res.status(400).json({ success: false, error: 'Ten tuyen la bat buoc' });
      }

      const dbPool = resolvePool();
      const result = await dbPool
        .request()
        .input('OldTuyen', sql.VarChar(20), id)
        .input('NewTuyen', sql.VarChar(20), TenTuyen.trim())
        .query(`
          UPDATE LichTrinh
          SET Tuyen = @NewTuyen
          WHERE Tuyen = @OldTuyen
        `);
      if (!result.rowsAffected?.[0]) {
        return sendError(res, 404, 'Khong tim thay tuyen xe can cap nhat');
      }

      res.json({ success: true, message: 'Cap nhat tuyen xe thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/tuyen-xe/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;

    try {
      const dbPool = resolvePool();
      const checkUsed = await dbPool
        .request()
        .input('Tuyen', sql.VarChar(20), id)
        .query('SELECT COUNT(*) AS cnt FROM LichTrinh WHERE Tuyen = @Tuyen');

      if (checkUsed.recordset[0].cnt > 0) {
        return res.status(400).json({
          success: false,
          error: 'Khong the xoa tuyen vi du lieu tuyen dang ton tai trong lich trinh'
        });
      }

      res.json({ success: true, message: 'Khong co ban ghi tuyen de xoa' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
