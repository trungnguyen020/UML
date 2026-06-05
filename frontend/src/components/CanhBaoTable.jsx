import { useState, useEffect } from 'react';
import { getCanhBao } from '../api';
import { FaExclamationTriangle, FaSync } from 'react-icons/fa';

const CanhBaoTable = ({ refreshTrigger }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const result = await getCanhBao();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [refreshTrigger]);

  const getCanhBaoColor = (loai) => {
    if (loai && loai.includes('đăng kiểm')) return 'bg-red-100 text-red-800 border-l-4 border-red-500';
    if (loai && loai.includes('phí')) return 'bg-orange-100 text-orange-800 border-l-4 border-orange-500';
    if (loai && loai.includes('khách')) return 'bg-yellow-100 text-yellow-800 border-l-4 border-yellow-500';
    return 'bg-gray-100 text-gray-800 border-l-4 border-gray-500';
  };

  const getSeverityBadge = (loai) => {
    if (loai && loai.includes('đăng kiểm')) return <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">CAO</span>;
    if (loai && loai.includes('phí')) return <span className="bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">TRUNG</span>;
    return <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">THẤP</span>;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-red-600">
          <FaExclamationTriangle /> Cảnh Báo
        </h2>
        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 flex items-center gap-2"
        >
          <FaSync className={loading ? 'animate-spin' : ''} /> Tải lại
        </button>
      </div>

      <div className="space-y-3">
        {data.length > 0 ? (
          data.map((item, idx) => (
            <div key={idx} className={`p-4 rounded ${getCanhBaoColor(item.LoaiCanhBao)}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold text-lg">{item.BienSo}</span>
                    {getSeverityBadge(item.LoaiCanhBao)}
                  </div>
                  <p className="font-semibold">{item.LoaiCanhBao}</p>
                  <p className="text-sm opacity-80 mt-1">{item.TenNhaXe}</p>

                  <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                    {item.HanDangKiem && (
                      <div>
                        <span className="opacity-75">Hạn đăng kiểm:</span>
                        <p className="font-semibold">
                          {new Date(item.HanDangKiem).toLocaleDateString('vi-VN')}
                        </p>
                      </div>
                    )}
                    {item.CongNoPhienBai && (
                      <div>
                        <span className="opacity-75">Công nợ:</span>
                        <p className="font-semibold">
                          {(item.CongNoPhienBai / 1000000).toFixed(1)}M
                        </p>
                      </div>
                    )}
                    {item.SoKhachChenhLech && (
                      <div>
                        <span className="opacity-75">Chênh lệch:</span>
                        <p className="font-semibold">{Math.abs(item.SoKhachChenhLech)} khách</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            {loading ? 'Đang tải...' : '✅ Không có cảnh báo'}
          </div>
        )}
      </div>
    </div>
  );
};

export default CanhBaoTable;
