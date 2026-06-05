import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Modal, Popconfirm, Select, Space, Table, message } from 'antd';
import { useEffect, useState } from 'react';
import { createNhanSu, deleteNhanSu, getNhanSu, getNhaXe, updateNhanSu } from '../api';

function NhanSuPage() {
  const [data, setData] = useState([]);
  const [nhaXeList, setNhaXeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filteredData = data.filter(item => 
    (item.HoTen || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenNhaXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.VaiTro || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.SoDienThoai || '').includes(searchText) ||
    (item.MaNS || '').toString().includes(searchText)
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [nhanSuData, nhaXeData] = await Promise.all([getNhanSu(), getNhaXe()]);
      setData(nhanSuData);
      setNhaXeList(nhaXeData);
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
    form.setFieldsValue(record);
    setOpen(true);
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await updateNhanSu(editing.MaNS, values);
        message.success('Cap nhat nhan su thanh cong');
      } else {
        await createNhanSu(values);
        message.success('Them nhan su thanh cong');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tac that bai');
    }
  };

  const onDelete = async (record) => {
    try {
      await deleteNhanSu(record.MaNS);
      message.success('Xoa nhan su thanh cong');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong xoa duoc, co the nhan su dang duoc su dung');
    }
  };

  const columns = [
    { title: 'Ma NS', dataIndex: 'MaNS' },
    { title: 'Ho ten', dataIndex: 'HoTen' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Vai tro', dataIndex: 'VaiTro' },
    { title: 'So dien thoai', dataIndex: 'SoDienThoai', render: (v) => v || '-' },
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
      title="Quan ly Nhan su (Tai xe / Phu xe)"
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
      <Table rowKey="MaNS" loading={loading} columns={columns} dataSource={filteredData} />

      <Modal
        title={editing ? 'Cap nhat Nhan su' : 'Them Nhan su'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="HoTen" label="Ho ten" rules={[{ required: true, message: 'Nhap ho ten' }]}>
            <Input />
          </Form.Item>

          <Form.Item name="MaNhaXe" label="Nha xe" rules={[{ required: true, message: 'Chon nha xe' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={nhaXeList.map((x) => ({ value: x.MaNhaXe, label: x.TenNhaXe }))}
            />
          </Form.Item>

          <Form.Item name="VaiTro" label="Vai tro" rules={[{ required: true, message: 'Chon vai tro' }]}>
            <Select
              options={[
                { value: 'Tài xế', label: 'Tài xế' },
                { value: 'Phụ xe', label: 'Phụ xe' },
                { value: 'Ban điều hành', label: 'Ban điều hành' },
              ]}
            />
          </Form.Item>

          <Form.Item name="SoDienThoai" label="Số điện thoại">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default NhanSuPage;
