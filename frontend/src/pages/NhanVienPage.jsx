import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Modal, Popconfirm, Select, Space, Table, message } from 'antd';
import { useEffect, useState } from 'react';
import { createNhanVien, deleteNhanVien, getNhanVien, updateNhanVien } from '../api';

function NhanVienPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const ds = await getNhanVien();
      setData(ds);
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
        // If password empty, don't send MatKhau
        const payload = { ...values };
        if (!payload.MatKhau) delete payload.MatKhau;
        await updateNhanVien(editing.MaNV, payload);
        message.success('Cập nhật thành công');
      } else {
        await createNhanVien(values);
        message.success('Thêm thành công');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tac that bai');
    }
  };

  const onDelete = async (record) => {
    try {
      await deleteNhanVien(record.MaNV);
      message.success('Xóa thành công');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong the xoa tai khoan nay');
    }
  };

  const columns = [
    { title: 'MaNV', dataIndex: 'MaNV' },
    { title: 'Ho ten', dataIndex: 'HoTen' },
    { title: 'Tai khoan', dataIndex: 'TaiKhoan' },
    { title: 'Vai tro', dataIndex: 'VaiTro' },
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
      title="Quan ly Nhan vien"
      extra={
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Them moi
          </Button>
        </Space>
      }
    >
      <Table rowKey="MaNV" loading={loading} columns={columns} dataSource={data} />

      <Modal title={editing ? 'Cap nhat nhan vien' : 'Them nhan vien'} open={open} onCancel={() => setOpen(false)} onOk={onSubmit}>
        <Form form={form} layout="vertical">
          <Form.Item name="HoTen" label="Ho ten" rules={[{ required: true, message: 'Nhap ho ten' }]}>
            <Input />
          </Form.Item>

          <Form.Item name="TaiKhoan" label="Tai khoan" rules={[{ required: true, message: 'Nhap tai khoan' }]}>
            <Input />
          </Form.Item>

          <Form.Item name="MatKhau" label="Mat khau" rules={[{ required: (form.getFieldValue('MaNV') ? false : true), message: 'Nhap mat khau' }]}>
            <Input.Password />
          </Form.Item>

          <Form.Item name="VaiTro" label="Vai tro" rules={[{ required: true, message: 'Chon vai tro' }]}>
            <Select options={[{ value: 'Admin', label: 'Admin' }, { value: 'Điều hành', label: 'Điều hành' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default NhanVienPage;
