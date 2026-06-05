import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, message } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { createXeKhach, deleteXeKhach, getNhaXe, getXeKhach, updateXeKhach } from '../api';

function XeKhachPage() {
  const [data, setData] = useState([]);
  const [nhaXe, setNhaXe] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filteredData = data.filter(item => 
    (item.BienSo || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenNhaXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.MaXe || '').toString().includes(searchText) ||
    (item.SoChoNgoi || '').toString().includes(searchText)
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [xeData, nhaXeData] = await Promise.all([getXeKhach(), getNhaXe()]);
      setData(xeData);
      setNhaXe(nhaXeData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      HanDangKiem: record.HanDangKiem ? dayjs(record.HanDangKiem) : null,
    });
    setOpen(true);
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    const payload = {
      ...values,
      HanDangKiem: values.HanDangKiem ? values.HanDangKiem.format('YYYY-MM-DD') : null,
    };

    try {
      if (editing) {
        await updateXeKhach(editing.MaXe, payload);
        message.success('Cap nhat thanh cong');
      } else {
        await createXeKhach(payload);
        message.success('Them thanh cong');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tac that bai');
    }
  };

  const onDelete = async (record) => {
    try {
      await deleteXeKhach(record.MaXe);
      message.success('Xoa thanh cong');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong xoa duoc');
    }
  };

  const columns = [
    { title: 'Ma', dataIndex: 'MaXe' },
    { title: 'Bien so', dataIndex: 'BienSo' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Loai xe', dataIndex: 'LoaiXe' },
    { title: 'So cho', dataIndex: 'SoChoNgoi' },
    {
      title: 'Han dang kiem',
      dataIndex: 'HanDangKiem',
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '-'),
    },
    {
      title: 'Hanh dong',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Xac nhan xoa?" onConfirm={() => onDelete(record)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Quan ly Xe khach"
      extra={
        <Space>
          <Input.Search
            placeholder="Tìm kiếm..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Them moi
          </Button>
        </Space>
      }
    >
      <Table rowKey="MaXe" loading={loading} columns={columns} dataSource={filteredData} />

      <Modal
        title={editing ? 'Cap nhat xe khach' : 'Them xe khach'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
      >
        <Form form={form} layout="vertical" initialValues={{ LoaiXe: 'Ghế ngồi' }}>
          <Form.Item name="BienSo" label="Bien so" rules={[{ required: true, message: 'Nhap bien so' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="MaNhaXe" label="Nha xe" rules={[{ required: true, message: 'Chon nha xe' }]}>
            <Select
              options={nhaXe.map((x) => ({ value: x.MaNhaXe, label: x.TenNhaXe }))}
              placeholder="Chon nha xe"
            />
          </Form.Item>
          <Form.Item name="LoaiXe" label="Loai xe" rules={[{ required: true, message: 'Chon loai xe' }]}>
            <Select
              options={[
                { value: 'Giường nằm', label: 'Giường nằm' },
                { value: 'Ghế ngồi', label: 'Ghế ngồi' },
                { value: 'Limousine', label: 'Limousine' },
              ]}
              placeholder="Chon loai xe"
            />
          </Form.Item>
          <Form.Item name="SoChoNgoi" label="So cho ngoi">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="HanDangKiem" label="Han dang kiem">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default XeKhachPage;
