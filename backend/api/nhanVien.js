const express = require('express');
const sql = require('mssql');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

module.exports = function nhanVienRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, requireRoles, sendError } = context;

  router.get('/nhan-vien', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT MaNV, HoTen, TaiKhoan, VaiTro
        FROM NhanVien
        ORDER BY VaiTro, HoTen
      `);
      res.json({ success: true, data: result.recordset || [] });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/nhan-vien', requireRoles('Admin'), async (req, res) => {
    const { HoTen, TaiKhoan, MatKhau, VaiTro } = req.body;
    if (!HoTen || !TaiKhoan || !MatKhau || !VaiTro) {
      return sendError(res, 400, 'Thiếu thông tin bắt buộc');
    }
    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('HoTen', sql.NVarChar(100), HoTen)
        .input('TaiKhoan', sql.VarChar(50), TaiKhoan)
        .input('MatKhau', sql.VarChar(50), MatKhau)
        .input('VaiTro', sql.NVarChar(50), VaiTro)
        .query(
          `INSERT INTO NhanVien (HoTen, TaiKhoan, MatKhau, VaiTro) VALUES (@HoTen, @TaiKhoan, @MatKhau, @VaiTro)`
        );
      res.json({ success: true, message: 'Thêm nhân viên thành công' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/nhan-vien/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    const { HoTen, TaiKhoan, MatKhau, VaiTro } = req.body;
    try {
      const dbPool = resolvePool();
      const reqObj = dbPool.request().input('MaNV', sql.Int, Number(id));
      if (HoTen !== undefined) reqObj.input('HoTen', sql.NVarChar(100), HoTen);
      if (TaiKhoan !== undefined) reqObj.input('TaiKhoan', sql.VarChar(50), TaiKhoan);
      if (MatKhau !== undefined) reqObj.input('MatKhau', sql.VarChar(50), MatKhau);
      if (VaiTro !== undefined) reqObj.input('VaiTro', sql.NVarChar(50), VaiTro);

      // Build update fragments
      const sets = [];
      if (HoTen !== undefined) sets.push('HoTen = @HoTen');
      if (TaiKhoan !== undefined) sets.push('TaiKhoan = @TaiKhoan');
      if (MatKhau !== undefined) sets.push('MatKhau = @MatKhau');
      if (VaiTro !== undefined) sets.push('VaiTro = @VaiTro');

      if (sets.length === 0) return sendError(res, 400, 'Không có trường để cập nhật');

      const sqlQuery = `UPDATE NhanVien SET ${sets.join(', ')} WHERE MaNV = @MaNV`;
      await reqObj.query(sqlQuery);
      res.json({ success: true, message: 'Cập nhật nhân viên thành công' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/nhan-vien/:id', requireRoles('Admin'), async (req, res) => {
    const { id } = req.params;
    try {
      // Decode token to get current logged-in MaNV
      let currentMaNV = null;
      try {
        const auth = req.headers['authorization'] || req.headers['Authorization'];
        if (auth && String(auth).toLowerCase().startsWith('bearer ')) {
          const token = auth.split(' ')[1];
          const payload = jwt.verify(token, JWT_SECRET);
          if (payload?.MaNV) currentMaNV = String(payload.MaNV);
        }
      } catch (e) {
        // ignore
      }

      if (currentMaNV && String(currentMaNV) === String(id)) {
        return sendError(res, 400, 'Không thể xóa tài khoản đang đăng nhập');
      }

      const dbPool = resolvePool();
      await dbPool.request().input('MaNV', sql.Int, Number(id)).query('DELETE FROM NhanVien WHERE MaNV = @MaNV');
      res.json({ success: true, message: 'Xóa nhân viên thành công' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
