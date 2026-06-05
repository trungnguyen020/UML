import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, InputNumber, Modal, Popconfirm, Progress, Row, Space, Statistic, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { createKhuVucBen, deleteKhuVucBen, getThongKeSlot, updateKhuVucBen } from '../api';

function SoDoBaiPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filteredData = data.filter(kv => 
    (kv.TenKhuVuc || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (kv.LoaiKhuVuc || '').toLowerCase().includes(searchText.toLowerCase())
  );

  const loadData = async () => {
    setLoading(true);
    try {
      setData(await getThongKeSlot());
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await updateKhuVucBen(editing.MaKhuVuc, values);
        message.success('Cập nhật khu vực bến thành công');
      } else {
        await createKhuVucBen(values);
        message.success('Thêm khu vực bến thành công');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tác thất bại');
    }
  };

  const onDelete = async (record) => {
    try {
      await deleteKhuVucBen(record.MaKhuVuc);
      message.success('Xóa khu vực bến thành công');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Không xóa được, khu vực có thể đang có xe');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const tong = useMemo(() => data.reduce((s, x) => s + Number(x.SucChuaToiDa || 0), 0), [data]);
  const dangDung = useMemo(() => data.reduce((s, x) => s + Number(x.SoXeHienTai || 0), 0), [data]);

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Sơ đồ bãi đỗ xe
        </Typography.Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm khu vực..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Thêm bãi đỗ mới
          </Button>
        </Space>
      </div>

      <Card loading={loading}>
        <Row gutter={16}>
          <Col span={8}>
            <Statistic title="Tong suc chua" value={tong} />
          </Col>
          <Col span={8}>
            <Statistic title="Dang su dung" value={dangDung} />
          </Col>
          <Col span={8}>
            <Statistic title="Con trong" value={Math.max(0, tong - dangDung)} />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        {filteredData.map((kv) => {
          const used = Number(kv.SoXeHienTai || 0);
          const max = Number(kv.SucChuaToiDa || 0);
          const percent = max ? Math.round((used / max) * 100) : 0;

          return (
            <Col key={kv.MaKhuVuc} xs={24} md={12} lg={8}>
              <Card
                title={kv.TenKhuVuc}
                loading={loading}
                extra={
                  <Space>
                    <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(kv)} />
                  </Space>
                }
              >
                <Progress percent={percent} status={percent > 90 ? 'exception' : 'active'} />
                <div style={{ marginTop: 12 }}>
                  <div>Đang dùng: {used}</div>
                  <div>Sức chứa tối đa: {max}</div>
                  <div>Còn trống: {Math.max(0, max - used)}</div>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      <Modal
        title={editing ? 'Cập nhật bãi đỗ / Số lượng slot' : 'Thêm bãi đỗ mới'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="TenKhuVuc" label="Tên khu vực" rules={[{ required: true, message: 'Nhập tên khu vực' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="LoaiKhuVuc" label="Loại khu vực">
            <Input placeholder="Ví dụ: Đón khách, Đỗ xe chờ, Nghỉ ngơi..." />
          </Form.Item>
          <Form.Item name="SucChuaToiDa" label="Sức chứa tối đa (tổng số slot)" rules={[{ required: true, message: 'Nhập sức chứa' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}

export default SoDoBaiPage;
