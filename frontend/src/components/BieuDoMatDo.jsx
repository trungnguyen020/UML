import { useState, useEffect } from 'react';
import { getThongKeTheoGio } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FaChartBar, FaSync } from 'react-icons/fa';

const BieuDoMatDo = ({ refreshTrigger }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const result = await getThongKeTheoGio();
    
    // Transform data for chart
    const chartData = result.map(item => ({
      gio: `${item.Gio}:00`,
      soXe: item.SoXe,
      gioNumber: item.Gio,
    })).sort((a, b) => a.gioNumber - b.gioNumber);

    setData(chartData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const tongXe = data.reduce((sum, item) => sum + item.soXe, 0);
  const gioNhieuXeNhat = data.length > 0 
    ? data.reduce((max, item) => item.soXe > max.soXe ? item : max)
    : null;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FaChartBar /> Thống Kê Xe Xuất Phát Theo Giờ
        </h2>
        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 flex items-center gap-2"
        >
          <FaSync className={loading ? 'animate-spin' : ''} /> Tải lại
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
          <p className="text-gray-600 text-sm">Tổng Xe Hôm Nay</p>
          <p className="text-3xl font-bold text-blue-600">{tongXe}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
          <p className="text-gray-600 text-sm">Giờ Cao Điểm</p>
          <p className="text-3xl font-bold text-green-600">
            {gioNhieuXeNhat?.gio || '-'}
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
          <p className="text-gray-600 text-sm">Xe Cao Điểm</p>
          <p className="text-3xl font-bold text-purple-600">
            {gioNhieuXeNhat?.soXe || '-'} xe
          </p>
        </div>
      </div>

      {/* Chart */}
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="gio" 
              tick={{ fontSize: 12 }}
              label={{ value: 'Giờ', position: 'insideBottomRight', offset: -5 }}
            />
            <YAxis 
              label={{ value: 'Số Xe', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={(value) => [`${value} xe`, 'Số Lượng']}
              labelFormatter={(label) => `Giờ: ${label}`}
            />
            <Legend />
            <Bar 
              dataKey="soXe" 
              fill="#3b82f6" 
              name="Số Xe Xuất Phát"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-96 flex items-center justify-center text-gray-500">
          {loading ? 'Đang tải...' : 'Không có dữ liệu'}
        </div>
      )}

      {/* Peak hour info */}
      {gioNhieuXeNhat && (
        <div className="mt-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">⚠️ Lưu ý:</span> Giờ cao điểm là {gioNhieuXeNhat.gio} với {gioNhieuXeNhat.soXe} xe xuất phát
          </p>
        </div>
      )}
    </div>
  );
};

export default BieuDoMatDo;
