import { useState, useEffect } from 'react';
import { getXeSapVaoBen, capNhatTrangThai } from '../api';
import { FaArrowDown, FaSync, FaCheck } from 'react-icons/fa';

const XeSapVaoBenTable = ({ refreshTrigger }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    const result = await getXeSapVaoBen();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const handleXacNhan = async (maLichTrinh) => {
    setUpdating(maLichTrinh);
    try {
      await capNhatTrangThai(maLichTrinh);
      // Xóa từ danh sách sau khi cập nhật
      setData(data.filter(item => item.MaLichTrinh !== maLichTrinh));
      alert('✅ Xác nhận vào bến thành công!');
    } catch (error) {
      alert('❌ Lỗi cập nhật: ' + error.message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FaArrowDown /> Xe Sắp Vào Bến (2 giờ tới)
        </h2>
        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 flex items-center gap-2"
        >
          <FaSync className={loading ? 'animate-spin' : ''} /> Tải lại
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="p-3 text-left">Biển Số</th>
              <th className="p-3 text-left">Nhà Xe</th>
              <th className="p-3 text-left">Tuyến</th>
              <th className="p-3 text-left">Vị Trí Đỗ</th>
              <th className="p-3 text-left">Giờ DK Vào</th>
              <th className="p-3 text-center">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-semibold">{item.BienSo}</td>
                  <td className="p-3">{item.TenNhaXe}</td>
                  <td className="p-3">{item.TenTuyen || item.MaTuyen}</td>
                  <td className="p-3">{item.ViTriDon}</td>
                  <td className="p-3">
                    {new Date(item.ThoiGianDuKienVaoBen).toLocaleTimeString('vi-VN')}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleXacNhan(item.MaLichTrinh)}
                      disabled={updating === item.MaLichTrinh}
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400 flex items-center gap-2 mx-auto"
                    >
                      <FaCheck /> {updating === item.MaLichTrinh ? 'Đang xử lý...' : 'Xác nhận'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-500">
                  {loading ? 'Đang tải...' : 'Không có xe sắp vào bến'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default XeSapVaoBenTable;
