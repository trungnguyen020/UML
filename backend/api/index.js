const express = require('express');
const sql = require('mssql');

const authRoutes = require('./auth');
const nhaXeRoutes = require('./nhaXe');
const xeKhachRoutes = require('./xeKhach');
const tuyenXeRoutes = require('./tuyenXe');
const khuVucBenRoutes = require('./khuVucBen');
const lichTrinhRoutes = require('./lichTrinh');
const dashboardRoutes = require('./dashboard');
const nhanSuRoutes = require('./nhanSu');
const nhanVienRoutes = require('./nhanVien');

function createApiRouter({ pool, getPool, executeQuery }) {
  const router = express.Router();

  const normalizeRole = (role) =>
    String(role || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const roleAliases = {
    admin: ['admin'],
    dieuhanh: ['dieu hanh', 'dieuhanh'],
    baove: ['bao ve', 'baove'],
    thungan: ['thu ngan', 'thungan'],
    giamsat: ['giam sat', 'giamsat']
  };

  const roleToKey = (role) => {
    const normalized = normalizeRole(role);
    if (roleAliases.admin.includes(normalized)) return 'admin';
    if (roleAliases.dieuhanh.includes(normalized)) return 'dieuhanh';
    if (roleAliases.baove.includes(normalized)) return 'baove';
    if (roleAliases.thungan.includes(normalized)) return 'thungan';
    if (roleAliases.giamsat.includes(normalized)) return 'giamsat';
    return '';
  };

  const jwt = require('jsonwebtoken');
  const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

  const getRoleFromRequest = (req) => {
    // Prefer token in Authorization header
    try {
      const auth = req.headers['authorization'] || req.headers['Authorization'];
      if (auth && String(auth).toLowerCase().startsWith('bearer ')) {
        const token = auth.split(' ')[1];
        const payload = jwt.verify(token, JWT_SECRET);
        if (payload?.VaiTro) return roleToKey(payload.VaiTro);
        if (payload?.role) return roleToKey(payload.role);
      }
    } catch (e) {
      // ignore verification errors and fallback to header
    }

    // Fallback to legacy header
    return roleToKey(req.headers['x-user-role']);
  };

  const requireRoles = (...acceptedRoles) => {
    const acceptedKeys = acceptedRoles.map(roleToKey).filter(Boolean);
    return (req, res, next) => {
      const requestRole = getRoleFromRequest(req);
      if (acceptedKeys.includes(requestRole)) {
        req.userRole = requestRole;
        return next();
      }
      return sendError(res, 401, 'Ban khong co quyen thuc hien thao tac nay');
    };
  };

  const STATUS_MESSAGES = {
    401: 'Khong duoc uy quyen. Vui long dang nhap lai',
    402: 'Can thanh toan cong no truoc khi tiep tuc',
    404: 'Khong tim thay tai nguyen',
    502: 'May chu trung gian loi, vui long thu lai sau',
    503: 'Dich vu tam thoi khong san sang, vui long thu lai sau',
    500: 'Loi may chu noi bo'
  };

  const sendError = (res, statusCode, customMessage, details) => {
    res.status(statusCode).json({
      success: false,
      statusCode,
      error: customMessage || STATUS_MESSAGES[statusCode] || STATUS_MESSAGES[500],
      details: details || null
    });
  };

  const handleApiError = (res, error) => {
    const errMsg = error?.message || '';
    if (
      errMsg.includes('Database connection chua san sang') ||
      error?.code === 'ENOTOPEN' ||
      error?.code === 'ETIMEOUT' ||
      error?.code === 'ESOCKET'
    ) {
      return sendError(res, 503);
    }
    return sendError(res, error?.statusCode || 500, errMsg || undefined);
  };

  const resolvePool = () => {
    const dbPool = typeof getPool === 'function' ? getPool() : pool;
    if (!dbPool) {
      throw new Error('Database connection chua san sang');
    }
    return dbPool;
  };

  const runWriteQuery = async (query) => {
    const dbPool = resolvePool();
    return dbPool.request().query(query);
  };

  const ensureTuyenXeTable = async () => {
    const query = `
      IF OBJECT_ID('dbo.TuyenXe', 'U') IS NULL
      BEGIN
        CREATE TABLE dbo.TuyenXe (
          MaTuyen NVARCHAR(50) NOT NULL PRIMARY KEY,
          TenTuyen NVARCHAR(100) NOT NULL,
          DiemDi NVARCHAR(100) NULL,
          DiemDen NVARCHAR(100) NULL,
          HanhTrinhNgan NVARCHAR(255) NULL,
          TrangThaiHoatDong BIT NOT NULL DEFAULT 1
        )
      END
    `;
    await runWriteQuery(query);
  };

  const context = {
    pool,
    getPool,
    executeQuery,
    resolvePool,
    runWriteQuery,
    handleApiError,
    sendError,
    ensureTuyenXeTable,
    requireRoles,
    getRoleFromRequest
  };

  router.use('/', authRoutes(context));
  router.use('/', nhaXeRoutes(context));
  router.use('/', xeKhachRoutes(context));
  router.use('/', tuyenXeRoutes(context));
  router.use('/', khuVucBenRoutes(context));
  router.use('/', lichTrinhRoutes(context));
  router.use('/', dashboardRoutes(context));
  router.use('/', nhanSuRoutes(context));
  router.use('/', nhanVienRoutes(context));

  return router;
}

module.exports = { createApiRouter };
