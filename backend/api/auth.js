const express = require('express');
const sql = require('mssql');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

module.exports = function authRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, sendError } = context;

  // POST /api/auth/login
  router.post('/auth/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username va password la bat buoc'
      });
    }

    try {
      const dbPool = resolvePool();
      const result = await dbPool
        .request()
        .input('TaiKhoan', sql.VarChar(50), username)
        .input('MatKhau', sql.VarChar(50), password)
        .query(`
          SELECT MaNV, HoTen, VaiTro, TaiKhoan
          FROM NhanVien
          WHERE TaiKhoan = @TaiKhoan AND MatKhau = @MatKhau
        `);

      const results = result.recordset || [];

      if (results.length === 0) {
        return sendError(res, 401, 'Ten dang nhap hoac mat khau khong dung');
      }

      const user = results[0];
      const token = jwt.sign(
        {
          MaNV: user.MaNV,
          HoTen: user.HoTen,
          VaiTro: user.VaiTro,
        },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.json({
        success: true,
        message: 'Dang nhap thanh cong',
        token,
        user: {
          MaNV: user.MaNV,
          HoTen: user.HoTen,
          VaiTro: user.VaiTro,
          TenTaiKhoan: user.TaiKhoan,
        },
      });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
