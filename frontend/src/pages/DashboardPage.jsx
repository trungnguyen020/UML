import { CarOutlined, ExclamationCircleOutlined, InboxOutlined, WarningOutlined } from '@ant-design/icons';
import { Button, Card, Col, Row, Space, Statistic, Table, Tag, Typography, message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  capNhatTrangThai,
  getCanhBao,
  getNhaXe,
  getThongKeSlot,
  getXeSapVaoBen,
  getXeTrongBen,
} from '../api';

function DashboardPage() {
  const [loading, setLoading] = useState(false);
  const [xeSapVao, setXeSapVao] = useState([]);
  const [xeTrongBen, setXeTrongBen] = useState([]);
  const [canhBao, setCanhBao] = useState([]);
  const [slotStats, setSlotStats] = useState([]);
  const [nhaXe, setNhaXe] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [a, b, c, d, e] = await Promise.all([
        getXeSapVaoBen(),
        getXeTrongBen(),
        getCanhBao(),
        getThongKeSlot(),
        getNhaXe(),
      ]);
      setXeSapVao(a);
      setXeTrongBen(b);
      setCanhBao(c);
      setSlotStats(d);
      setNhaXe(e);
    } catch (_) {
      message.error('Khong tai du lieu dashboard duoc');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 30000);
    return () => clearInterval(timer);
  }, [loadData]);

  const tongSlotTrong = useMemo(() => {
    const tong = slotStats.reduce((s, x) => s + Number(x.SucChuaToiDa || 0), 0);
    const dangDung = slotStats.reduce((s, x) => s + Number(x.SoXeHienTai || 0), 0);
    return Math.max(0, tong - dangDung);
  }, [slotStats]);

  const noQuaHan = useMemo(
    () => nhaXe.filter((x) => Number(x.CongNoPhienBai || 0) > 10000000).length,
    [nhaXe]
  );

  const xacNhanVaoBen = async (record) => {
    try {
      await capNhatTrangThai(record.MaLichTrinh);
      message.success('Cap nhat thanh cong');
      loadData();
    } catch (_) {
      message.error('Cap nhat that bai');
    }
  };

  const columnsSapVao = [
    { title: 'Bien so', dataIndex: 'BienSo' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Tuyen', dataIndex: 'MaTuyen' },
    { title: 'Vi tri do', dataIndex: 'ViTriDon' },
    {
      title: 'Gio du kien',
      dataIndex: 'ThoiGianDuKienVaoBen',
      render: (v) => (v ? new Date(v).toLocaleString('vi-VN') : '-'),
    },
    {
      title: 'Hanh dong',
      render: (_, record) => (
        <Button type="primary" size="small" onClick={() => xacNhanVaoBen(record)}>
          Xac nhan vao ben
        </Button>
      ),
    },
  ];

  const columnsTrongBen = [
    { title: 'Bien so', dataIndex: 'BienSo' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Tuyen', dataIndex: 'MaTuyen' },
    { title: 'Vi tri do', dataIndex: 'ViTriDon' },
    {
      title: 'Gio vao',
      dataIndex: 'ThoiGianThucTeVaoBen',
      render: (v) => (v ? new Date(v).toLocaleString('vi-VN') : '-'),
    },
    {
      title: 'Trang thai',
      dataIndex: 'TinhTrangDieuHanh',
      render: (v) => <Tag color={v === 'Da vao ben' ? 'green' : 'blue'}>{v}</Tag>,
    },
  ];

  const columnsCanhBao = [
    { title: 'Bien so', dataIndex: 'BienSo' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    {
      title: 'Canh bao',
      dataIndex: 'LoaiCanhBao',
      render: (v) => {
        let color = 'gold';
        if (String(v).includes('dang kiem')) color = 'red';
        if (String(v).includes('phi')) color = 'orange';
        return <Tag color={color}>{v}</Tag>;
      },
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Dashboard dieu hanh
      </Typography.Title>

      <Row gutter={16}>
        <Col xs={24} md={12} lg={6}>
          <Card>
            <Statistic title="Tong xe trong ben" value={xeTrongBen.length} prefix={<CarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={12} lg={6}>
          <Card>
            <Statistic title="Xe sap vao ben" value={xeSapVao.length} prefix={<InboxOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={12} lg={6}>
          <Card>
            <Statistic title="Slot trong" value={tongSlotTrong} prefix={<WarningOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={12} lg={6}>
          <Card>
            <Statistic title="No qua han" value={noQuaHan} prefix={<ExclamationCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card title="Xe sap vao ben">
        <Table rowKey="MaLichTrinh" loading={loading} columns={columnsSapVao} dataSource={xeSapVao} />
      </Card>

      <Card title="Xe trong ben">
        <Table rowKey="MaLichTrinh" loading={loading} columns={columnsTrongBen} dataSource={xeTrongBen} />
      </Card>

      <Card title="Canh bao">
        <Table rowKey={(row) => `${row.MaXe}-${row.LoaiCanhBao}`} loading={loading} columns={columnsCanhBao} dataSource={canhBao} />
      </Card>
    </Space>
  );
}

export default DashboardPage;
