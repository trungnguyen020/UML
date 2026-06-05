import { Card, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getThongKeTheoGio } from '../api';

function ThongKePage() {
  const [data, setData] = useState([]);

  const loadData = async () => {
    const raw = await getThongKeTheoGio();
    const transformed = raw
      .map((item) => ({
        gio: `${item.Gio}:00`,
        soXe: Number(item.SoXe || 0),
        sortKey: Number(item.Gio || 0),
      }))
      .sort((a, b) => a.sortKey - b.sortKey);
    setData(transformed);
  };

  useEffect(() => {
    loadData();
  }, []);

  const tongXe = useMemo(() => data.reduce((s, x) => s + x.soXe, 0), [data]);

  return (
    <Card>
      <Typography.Title level={3} style={{ marginTop: 0 }}>
        Thong ke xe theo gio
      </Typography.Title>
      <Typography.Paragraph>Tong so xe hom nay: {tongXe}</Typography.Paragraph>

      <div style={{ width: '100%', height: 420 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="gio" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="soXe" fill="#1677ff" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default ThongKePage;
