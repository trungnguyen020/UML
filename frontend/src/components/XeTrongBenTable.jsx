import { useState, useEffect } from 'react';
import { getXeTrongBen } from '../api';
import { FaBus, FaSync } from 'react-icons/fa';

const XeTrongBenTable = ({ refreshTrigger }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const result = await getXeTrongBen();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [refreshTrigger]);

  const getTrangThaiColor = (trangThai) => {
    if (trangThai === 'Đã vào bến') return 'bg-green-100 text-green-800';
    if (trangThai === 'Đang đón khách') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FaBus /> Xe Hiện Có Trong Bến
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
              <th className="p-3 text-left">Giờ Vào</th>
              <th className="p-3 text-left">Trạng Thái</th>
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
                    {item.ThoiGianThucTeVaoBen 
                      ? new Date(item.ThoiGianThucTeVaoBen).toLocaleTimeString('vi-VN')
                      : '-'
                    }
                  </td>
                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTrangThaiColor(item.TinhTrangDieuHanh)}`}>
                      {item.TinhTrangDieuHanh}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-500">
                  {loading ? 'Đang tải...' : 'Không có xe nào trong bến'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default XeTrongBenTable;
