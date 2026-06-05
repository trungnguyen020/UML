import { useState, useEffect } from 'react';
import { getThongKeSlot } from '../api';
import { FaParking, FaSync } from 'react-icons/fa';

const SoDoBaiXe = ({ refreshTrigger }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const result = await getThongKeSlot();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const getTyLePhutTruc = (soXe, sucChua) => {
    return Math.round((soXe / sucChua) * 100);
  };

  const getColorByUsage = (percent) => {
    if (percent <= 50) return 'bg-green-500';
    if (percent <= 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FaParking /> Sơ Đồ Bãi Xe
        </h2>
        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 flex items-center gap-2"
        >
          <FaSync className={loading ? 'animate-spin' : ''} /> Tải lại
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.length > 0 ? (
          data.map((item, idx) => {
            const percent = getTyLePhutTruc(item.SoXeHienTai, item.SucChuaToiDa);
            const color = getColorByUsage(percent);

            return (
              <div key={idx} className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition">
                <h3 className="text-lg font-bold mb-4 text-center">{item.TenKhuVuc}</h3>

                {/* Parking grid visual */}
                <div className="mb-4">
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {Array.from({ length: item.SucChuaToiDa }).map((_, slotIdx) => (
                      <div
                        key={slotIdx}
                        className={`aspect-square rounded border-2 ${
                          slotIdx < item.SoXeHienTai
                            ? 'bg-red-300 border-red-500'
                            : 'bg-green-200 border-green-400'
                        } flex items-center justify-center text-xs font-semibold`}
                      >
                        {slotIdx + 1}
                      </div>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-2 overflow-hidden">
                    <div
                      className={`h-full ${color} transition-all duration-300`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Statistics */}
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Xe hiện tại:</span>
                    <span className="font-bold">{item.SoXeHienTai} / {item.SucChuaToiDa}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Slot trống:</span>
                    <span className="font-bold text-green-600">
                      {item.SucChuaToiDa - item.SoXeHienTai}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Độ phủ:</span>
                    <span className={`font-bold ${color.replace('bg-', 'text-').replace('500', '600')}`}>
                      {percent}%
                    </span>
                  </div>
                </div>

                {/* Status badge */}
                <div className="mt-3">
                  {percent <= 50 && (
                    <div className="bg-green-100 text-green-700 px-3 py-1 rounded text-center text-xs font-semibold">
                      ✅ Còn chỗ
                    </div>
                  )}
                  {percent > 50 && percent <= 80 && (
                    <div className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded text-center text-xs font-semibold">
                      ⚠️ Nearly Full
                    </div>
                  )}
                  {percent > 80 && (
                    <div className="bg-red-100 text-red-700 px-3 py-1 rounded text-center text-xs font-semibold">
                      🔴 Sắp đầy
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full p-8 text-center text-gray-500">
            {loading ? 'Đang tải...' : 'Không có dữ liệu'}
          </div>
        )}
      </div>
    </div>
  );
};

export default SoDoBaiXe;
