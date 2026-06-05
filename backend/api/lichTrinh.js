const express = require('express');
const sql = require('mssql');

module.exports = function lichTrinhRoutes(context) {
  const router = express.Router();
  const { resolvePool, handleApiError, sendError, requireRoles, getRoleFromRequest } = context;

  const canManageLichTrinh = (roleKey) => ['admin', 'dieuhanh'].includes(roleKey);

  const mapStatusToDb = (status) => {
    switch (status) {
      case 'Cho xac nhan':
      case 'Sap vao ben':
        return 'Chờ';
      case 'Da vao ben':
        return 'Đã vào';
      case 'Dang don khach':
        return 'Đang đón';
      case 'Da xuat ben':
        return 'Đã xuất';
      default:
        return status || 'Chờ';
    }
  };

  router.get('/lich-trinh', requireRoles('Admin', 'Điều hành', 'Bảo vệ', 'Giám sát'), async (req, res) => {
    try {
      const dbPool = resolvePool();
      const result = await dbPool.request().query(`
        SELECT
          lt.MaLT AS MaLichTrinh,
          lt.BienSo AS MaXe,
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
          lt.MaBai AS MaKhuVucDonKhach,
          b.TenBai AS TenKhuVuc,
          lt.TaiXe AS MaTaiXe,
          txe.HoTen AS TenTaiXe,
          lt.PhuXe AS MaPhuXe,
          pxe.HoTen AS TenPhuXe,
          lt.GioVao AS ThoiGianDuKienVaoBen,
          NULL AS ThoiGianDuKienRoiBen,
          CASE WHEN lt.TrangThai IN (N'Đã vào', N'Đang đón', N'Đã xuất') THEN lt.GioVao ELSE NULL END AS ThoiGianThucTeVaoBen,
          CASE WHEN lt.TrangThai = N'Đã xuất' THEN lt.GioVao ELSE NULL END AS ThoiGianThucTeXuatBen,
          CASE
            WHEN lt.TrangThai = N'Chờ' AND lt.GioVao BETWEEN GETDATE() AND DATEADD(HOUR, 2, GETDATE()) THEN N'Sap vao ben'
            WHEN lt.TrangThai = N'Chờ' THEN N'Cho xac nhan'
            WHEN lt.TrangThai = N'Đã vào' THEN N'Da vao ben'
            WHEN lt.TrangThai = N'Đang đón' THEN N'Dang don khach'
            WHEN lt.TrangThai = N'Đã xuất' THEN N'Da xuat ben'
            ELSE lt.TrangThai
          END AS TinhTrangDieuHanh,
          ISNULL(bb.SoKhachThuc, 0) AS SoKhach,
          bb.GhiChu
        FROM LichTrinh lt
        JOIN Xe x ON lt.BienSo = x.BienSo
        JOIN NhaXe nx ON x.MaNhaXe = nx.MaNhaXe
        LEFT JOIN BaiDo b ON lt.MaBai = b.MaBai
        LEFT JOIN TaiXe txe ON lt.TaiXe = txe.MaTX
        LEFT JOIN TaiXe pxe ON lt.PhuXe = pxe.MaTX
        OUTER APPLY (
          SELECT TOP 1 SoKhachThuc, GhiChu
          FROM BienBan bb
          WHERE bb.MaLT = lt.MaLT
          ORDER BY bb.NgayGio DESC
        ) bb
        ORDER BY lt.GioVao DESC
      `);
      const results = result.recordset || [];
      res.json({ success: true, data: results });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.post('/lich-trinh', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    const {
      MaXe,
      MaTuyen,
      MaTaiXe,
      MaPhuXe,
      MaKhuVucDonKhach,
      ThoiGianDuKienVaoBen,
      ThoiGianDuKienRoiBen,
      MaNVDieuHanh,
      TinhTrangDieuHanh,
      SoKhach,
      GhiChu
    } = req.body;

    if (!MaXe || !MaTuyen || !MaKhuVucDonKhach || !ThoiGianDuKienVaoBen) {
      return res.status(400).json({
        success: false,
        error: 'Thong tin lich trinh khong day du'
      });
    }

    try {
      const dbPool = resolvePool();

      const activeSchedule = await dbPool
        .request()
        .input('BienSo', sql.VarChar(15), MaXe)
        .query(`
          SELECT TOP 1 MaLT
          FROM LichTrinh
          WHERE BienSo = @BienSo
            AND TrangThai <> N'Đã xuất'
          ORDER BY GioVao DESC
        `);

      if (activeSchedule.recordset?.length) {
        return res.status(400).json({
          success: false,
          error: 'Xe nay dang co lich trinh chua xuat ben, khong the tao lich trinh moi'
        });
      }

      let taiXeId = MaTaiXe ? Number(MaTaiXe) : null;

      if (!taiXeId) {
        const fallbackTaiXe = await dbPool
          .request()
          .input('BienSo', sql.VarChar(15), MaXe)
          .query(`
            SELECT TOP 1 tx.MaTX
            FROM Xe x
            JOIN TaiXe tx ON tx.MaNhaXe = x.MaNhaXe
            WHERE x.BienSo = @BienSo
            ORDER BY tx.MaTX
          `);

        taiXeId = fallbackTaiXe.recordset?.[0]?.MaTX || null;
      }

      if (!taiXeId) {
        return res.status(400).json({
          success: false,
          error: 'Khong tim thay tai xe phu hop cho xe da chon'
        });
      }

      const insertResult = await dbPool
        .request()
        .input('BienSo', sql.VarChar(15), MaXe)
        .input('Tuyen', sql.VarChar(20), MaTuyen)
        .input('GioVao', sql.DateTime, ThoiGianDuKienVaoBen)
        .input('MaBai', sql.Int, Number(MaKhuVucDonKhach))
        .input('TaiXe', sql.Int, taiXeId)
        .input('PhuXe', sql.Int, MaPhuXe ? Number(MaPhuXe) : null)
        .input('TrangThai', sql.NVarChar(30), mapStatusToDb(TinhTrangDieuHanh || 'Cho xac nhan'))
        .query(`
          INSERT INTO LichTrinh (BienSo, Tuyen, GioVao, MaBai, TaiXe, PhuXe, TrangThai)
          VALUES (@BienSo, @Tuyen, @GioVao, @MaBai, @TaiXe, @PhuXe, @TrangThai);
          SELECT SCOPE_IDENTITY() AS MaLT;
        `);

      const maLT = Number(insertResult.recordset?.[0]?.MaLT);
      if (!Number.isNaN(maLT) && (SoKhach !== undefined || GhiChu)) {
        const soKhach = Number(SoKhach || 0);
        await dbPool
          .request()
          .input('MaLT', sql.Int, maLT)
          .input('MaNV', sql.Int, Number(MaNVDieuHanh || 1))
          .input('SoKhachVe', sql.Int, soKhach)
          .input('SoKhachThuc', sql.Int, soKhach)
          .input('GhiChu', sql.NVarChar(255), GhiChu || null)
          .query(`
            INSERT INTO BienBan (MaLT, MaNV, SoKhachVe, SoKhachThuc, GhiChu)
            VALUES (@MaLT, @MaNV, @SoKhachVe, @SoKhachThuc, @GhiChu)
          `);
      }

      res.json({ success: true, message: 'Them lich trinh thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.put('/lich-trinh/:id', requireRoles('Admin', 'Điều hành', 'Bảo vệ'), async (req, res) => {
    const { id } = req.params;
    const {
      MaXe,
      MaTuyen,
      MaTaiXe,
      MaPhuXe,
      MaKhuVucDonKhach,
      ThoiGianDuKienVaoBen,
      ThoiGianDuKienRoiBen,
      MaNVDieuHanh,
      TinhTrangDieuHanh,
      SoKhach,
      GhiChu
    } = req.body;

    try {
      const dbPool = resolvePool();
      const userRole = getRoleFromRequest(req);

      if (!canManageLichTrinh(userRole)) {
        const allowedForGuard = ['TinhTrangDieuHanh'];
        const keys = Object.keys(req.body || {}).filter((k) => req.body[k] !== undefined);
        const isGuardAction =
          keys.length > 0 &&
          keys.every((k) => allowedForGuard.includes(k)) &&
          mapStatusToDb(TinhTrangDieuHanh) === 'Đã xuất';

        if (!isGuardAction) {
          return sendError(res, 401, 'Bao ve chi duoc xac nhan xe da ra bai');
        }
      }

      const currentResult = await dbPool
        .request()
        .input('MaLT', sql.Int, Number(id))
        .query('SELECT MaLT, BienSo, TrangThai FROM LichTrinh WHERE MaLT = @MaLT');

      const current = currentResult.recordset?.[0];
      if (!current) {
        return sendError(res, 404, 'Khong tim thay lich trinh');
      }

      if (canManageLichTrinh(userRole) && MaXe !== undefined) {
        const activeSchedule = await dbPool
          .request()
          .input('BienSo', sql.VarChar(15), MaXe)
          .input('MaLT', sql.Int, Number(id))
          .query(`
            SELECT TOP 1 MaLT
            FROM LichTrinh
            WHERE BienSo = @BienSo
              AND MaLT <> @MaLT
              AND TrangThai <> N'Đã xuất'
          `);

        if (activeSchedule.recordset?.length) {
          return res.status(400).json({
            success: false,
            error: 'Xe nay dang co lich trinh chua xuat ben, khong the doi sang xe nay'
          });
        }
      }

      const updates = [];
      const updateRequest = dbPool.request().input('MaLT', sql.Int, Number(id));

      if (MaXe !== undefined) {
        updates.push('BienSo = @BienSo');
        updateRequest.input('BienSo', sql.VarChar(15), MaXe);
      }
      if (MaTuyen !== undefined) {
        updates.push('Tuyen = @Tuyen');
        updateRequest.input('Tuyen', sql.VarChar(20), MaTuyen);
      }
      if (ThoiGianDuKienVaoBen !== undefined) {
        updates.push('GioVao = @GioVao');
        updateRequest.input('GioVao', sql.DateTime, ThoiGianDuKienVaoBen);
      }
      if (MaKhuVucDonKhach !== undefined) {
        updates.push('MaBai = @MaBai');
        updateRequest.input('MaBai', sql.Int, Number(MaKhuVucDonKhach));
      }
      if (MaTaiXe !== undefined) {
        updates.push('TaiXe = @TaiXe');
        updateRequest.input('TaiXe', sql.Int, Number(MaTaiXe));
      }
      if (MaPhuXe !== undefined) {
        updates.push('PhuXe = @PhuXe');
        updateRequest.input('PhuXe', sql.Int, MaPhuXe ? Number(MaPhuXe) : null);
      }
      if (TinhTrangDieuHanh !== undefined) {
        updates.push('TrangThai = @TrangThai');
        updateRequest.input('TrangThai', sql.NVarChar(30), mapStatusToDb(TinhTrangDieuHanh));
      }

      if (updates.length > 0) {
        await updateRequest.query(`
          UPDATE LichTrinh
          SET ${updates.join(', ')}
          WHERE MaLT = @MaLT
        `);
      }

      if (canManageLichTrinh(userRole) && (SoKhach !== undefined || GhiChu !== undefined)) {
        const soKhach = Number(SoKhach || 0);
        const bbResult = await dbPool
          .request()
          .input('MaLT', sql.Int, Number(id))
          .query('SELECT TOP 1 SoBB FROM BienBan WHERE MaLT = @MaLT ORDER BY NgayGio DESC');

        const soBB = bbResult.recordset?.[0]?.SoBB;
        if (soBB) {
          await dbPool
            .request()
            .input('SoBB', sql.Int, soBB)
            .input('SoKhach', sql.Int, soKhach)
            .input('GhiChu', sql.NVarChar(255), GhiChu || null)
            .query(`
              UPDATE BienBan
              SET SoKhachVe = @SoKhach,
                  SoKhachThuc = @SoKhach,
                  GhiChu = COALESCE(@GhiChu, GhiChu)
              WHERE SoBB = @SoBB
            `);
        } else {
          await dbPool
            .request()
            .input('MaLT', sql.Int, Number(id))
            .input('MaNV', sql.Int, Number(MaNVDieuHanh || 1))
            .input('SoKhach', sql.Int, soKhach)
            .input('GhiChu', sql.NVarChar(255), GhiChu || null)
            .query(`
              INSERT INTO BienBan (MaLT, MaNV, SoKhachVe, SoKhachThuc, GhiChu)
              VALUES (@MaLT, @MaNV, @SoKhach, @SoKhach, @GhiChu)
            `);
        }
      }

      const newStatus = mapStatusToDb(TinhTrangDieuHanh || current.TrangThai);
      if (newStatus === 'Đã xuất' && current.TrangThai !== 'Đã xuất') {
        const ltInfo = await dbPool
          .request()
          .input('MaLT', sql.Int, Number(id))
          .query(`
            SELECT lt.MaLT, x.MaNhaXe
            FROM LichTrinh lt
            JOIN Xe x ON lt.BienSo = x.BienSo
            WHERE lt.MaLT = @MaLT
          `);

        const maNhaXe = ltInfo.recordset?.[0]?.MaNhaXe;
        if (maNhaXe) {
          const ptCheck = await dbPool
            .request()
            .input('MaLT', sql.Int, Number(id))
            .query('SELECT COUNT(*) AS cnt FROM PhieuThu WHERE MaLT = @MaLT');

          if ((ptCheck.recordset?.[0]?.cnt || 0) === 0) {
            await dbPool
              .request()
              .input('MaLT', sql.Int, Number(id))
              .input('MaNhaXe', sql.Int, Number(maNhaXe))
              .input('SoTien', sql.Decimal(18, 0), 200000)
              .query(`
                INSERT INTO PhieuThu (MaLT, MaNhaXe, SoTien, DaThu, NgayThu)
                VALUES (@MaLT, @MaNhaXe, @SoTien, 0, NULL)
              `);

            await dbPool
              .request()
              .input('MaNhaXe', sql.Int, Number(maNhaXe))
              .input('SoTien', sql.Decimal(18, 0), 200000)
              .query('UPDATE NhaXe SET CongNo = ISNULL(CongNo, 0) + @SoTien WHERE MaNhaXe = @MaNhaXe');
          }
        }
      }

      res.json({ success: true, message: 'Cap nhat lich trinh thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  router.delete('/lich-trinh/:id', requireRoles('Admin', 'Điều hành'), async (req, res) => {
    const { id } = req.params;

    try {
      const dbPool = resolvePool();
      await dbPool
        .request()
        .input('MaLT', sql.Int, Number(id))
        .query(`
          DELETE FROM BienBan WHERE MaLT = @MaLT;
          DELETE FROM PhieuThu WHERE MaLT = @MaLT;
          DELETE FROM LichTrinh WHERE MaLT = @MaLT;
        `);
      res.json({ success: true, message: 'Xoa lich trinh thanh cong' });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  return router;
};
