const express = require('express');
const sql = require('mssql');

module.exports = function dashboardRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, requireRoles } = context;

  router.get('/thong-ke-slot', requireRoles('Admin'), async (req, res) => {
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

  router.get('/xe-trong-ben', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          lt.MaLT AS MaLichTrinh,
          x.BienSo,
          nx.TenNhaXe,
          lt.Tuyen AS MaTuyen,
          lt.Tuyen AS TenTuyen,
          CASE
            WHEN CHARINDEX('-', lt.Tuyen) > 0 THEN LEFT(lt.Tuyen, CHARINDEX('-', lt.Tuyen) - 1)
            ELSE lt.Tuyen
          END AS DiemDi,
          CASE
            WHEN CHARINDEX('-', lt.Tuyen) > 0 THEN SUBSTRING(lt.Tuyen, CHARINDEX('-', lt.Tuyen) + 1, LEN(lt.Tuyen))
            ELSE NULL
          END AS DiemDen,
          lt.GioVao AS ThoiGianDuKienVaoBen,
          lt.GioVao AS ThoiGianThucTeVaoBen,
          b.TenBai AS ViTriDon,
          CASE
            WHEN lt.TrangThai = N'Đã vào' THEN N'Da vao ben'
            WHEN lt.TrangThai = N'Đang đón' THEN N'Dang don khach'
            ELSE lt.TrangThai
          END AS TinhTrangDieuHanh
        FROM LichTrinh lt
        JOIN Xe x ON lt.BienSo = x.BienSo
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        LEFT JOIN BaiDo b ON lt.MaBai = b.MaBai
        WHERE lt.TrangThai IN (N'Đã vào', N'Đang đón')
        ORDER BY lt.GioVao DESC
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/xe-sap-vao-ben', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          lt.MaLT AS MaLichTrinh,
          x.BienSo,
          nx.TenNhaXe,
          lt.Tuyen AS MaTuyen,
          lt.Tuyen AS TenTuyen,
          CASE
            WHEN CHARINDEX('-', lt.Tuyen) > 0 THEN LEFT(lt.Tuyen, CHARINDEX('-', lt.Tuyen) - 1)
            ELSE lt.Tuyen
          END AS DiemDi,
          CASE
            WHEN CHARINDEX('-', lt.Tuyen) > 0 THEN SUBSTRING(lt.Tuyen, CHARINDEX('-', lt.Tuyen) + 1, LEN(lt.Tuyen))
            ELSE NULL
          END AS DiemDen,
          lt.GioVao AS ThoiGianDuKienVaoBen,
          b.TenBai AS ViTriDon,
          N'Sap vao ben' AS TinhTrangDieuHanh
        FROM LichTrinh lt
        JOIN Xe x ON lt.BienSo = x.BienSo
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        LEFT JOIN BaiDo b ON lt.MaBai = b.MaBai
        WHERE lt.GioVao BETWEEN GETDATE() AND DATEADD(HOUR, 2, GETDATE())
          AND lt.TrangThai = N'Chờ'
        ORDER BY lt.GioVao ASC
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/canh-bao', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          x.BienSo AS MaXe,
          x.BienSo,
          nx.TenNhaXe,
          N'Xe het han đăng kiểm' AS LoaiCanhBao,
          x.HanDangKiem,
          nx.CongNo AS CongNoPhienBai,
          0 AS SoKhachChenhLech
        FROM Xe x
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        WHERE x.HanDangKiem < CAST(GETDATE() AS DATE)

        UNION ALL

        SELECT
          x.BienSo AS MaXe,
          x.BienSo,
          nx.TenNhaXe,
          N'Nhà xe nợ phí bến bãi' AS LoaiCanhBao,
          x.HanDangKiem,
          nx.CongNo AS CongNoPhienBai,
          0 AS SoKhachChenhLech
        FROM NhaXe nx
        JOIN Xe x ON x.MaNhaXe = nx.MaNhaXe
        WHERE nx.CongNo > 10000000

        UNION ALL

        SELECT
          x.BienSo AS MaXe,
          x.BienSo,
          nx.TenNhaXe,
          N'Chênh lệch khách trên biên bản' AS LoaiCanhBao,
          x.HanDangKiem,
          nx.CongNo AS CongNoPhienBai,
          (bb.SoKhachThuc - bb.SoKhachVe) AS SoKhachChenhLech
        FROM BienBan bb
        JOIN LichTrinh lt ON bb.MaLT = lt.MaLT
        JOIN Xe x ON lt.BienSo = x.BienSo
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        WHERE ABS(bb.SoKhachThuc - bb.SoKhachVe) > 3
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/thong-ke-theo-gio', requireRoles('Admin'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT DATEPART(HOUR, GioVao) AS Gio, COUNT(MaLT) AS SoXe
        FROM LichTrinh
        WHERE CAST(GioVao AS DATE) = CAST(GETDATE() AS DATE)
        GROUP BY DATEPART(HOUR, GioVao)
        ORDER BY Gio
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/cap-nhat-trang-thai/:id', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    const { id } = req.params;
    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('MaLT', sql.Int, Number(id))
        .query(`
          UPDATE LichTrinh
          SET TrangThai = N'Đã vào'
          WHERE MaLT = @MaLT
        `);
      res.json({ success: true, message: 'Cap nhat trang thai thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.get('/health', (req, res) => {
    res.json({
      success: true,
      message: 'Server dang chay binh thuong',
      timestamp: new Date()
    });
  });

  return router;
};
