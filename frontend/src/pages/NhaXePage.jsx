import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Modal, Popconfirm, Space, Table, message } from 'antd';
import { useEffect, useState } from 'react';
import { createNhaXe, deleteNhaXe, getNhaXe, updateNhaXe, thanhToanNhaXe } from '../api';
import { useAuth } from '../AuthContext';
import { getUserRoleKey, ROLE_KEYS } from '../roles';

function NhaXePage() {
  const { user } = useAuth();
  const roleKey = getUserRoleKey(user);
  const canManageNhaXe = roleKey === ROLE_KEYS.ADMIN;
  const canDoThanhToan = [ROLE_KEYS.ADMIN, ROLE_KEYS.THU_NGAN].includes(roleKey);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [thanhToanNhaXeId, setThanhToanNhaXeId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();
  const [thanhToanForm] = Form.useForm();

  const filteredData = data.filter(item => 
    (item.TenNhaXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.SoDienThoai || '').includes(searchText) ||
    (item.MaNhaXe || '').toString().includes(searchText)
  );

  const loadData = async () => {
    setLoading(true);
    try {
      setData(await getNhaXe());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    if (!canManageNhaXe) {
      message.warning('Ban khong co quyen them nha xe');
      return;
    }
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    if (!canManageNhaXe) {
      message.warning('Ban khong co quyen cap nhat nha xe');
      return;
    }
    setEditing(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  const onSubmit = async () => {
    if (!canManageNhaXe) {
      message.warning('Ban khong co quyen thao tac nha xe');
      return;
    }

    const values = await form.validateFields();
    try {
      if (editing) {
        await updateNhaXe(editing.MaNhaXe, values);
        message.success('Cap nhat thanh cong');
      } else {
        await createNhaXe(values);
        message.success('Them thanh cong');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tac that bai');
    }
  };

  const onDelete = async (record) => {
    if (!canManageNhaXe) {
      message.warning('Ban khong co quyen xoa nha xe');
      return;
    }

    try {
      await deleteNhaXe(record.MaNhaXe);
      message.success('Xoa thanh cong');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong xoa duoc');
    }
  };

  const openThanhToan = (record) => {
    if (!canDoThanhToan) {
      message.warning('Ban khong co quyen thanh toan cong no');
      return;
    }
    setThanhToanNhaXeId(record.MaNhaXe);
    thanhToanForm.resetFields();
  };

  const onSubmitThanhToan = async () => {
    const values = await thanhToanForm.validateFields();
    try {
      await thanhToanNhaXe(thanhToanNhaXeId, { soTien: values.soTien });
      message.success('Thanh toán thành công');
      setThanhToanNhaXeId(null);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thanh toán thất bại');
    }
  };

  const columns = [
    { title: 'Ma', dataIndex: 'MaNhaXe' },
    { title: 'Ten nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Dia chi', dataIndex: 'DiaChiTruSo' },
    { title: 'So dien thoai', dataIndex: 'SoDienThoai' },
    {
      title: 'Công nợ',
      dataIndex: 'CongNoPhienBai',
      render: (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v || 0),
    },
    {
      title: 'Hanh dong',
      render: (_, record) => (
        <Space>
          {canDoThanhToan && (
            <Button type="default" onClick={() => openThanhToan(record)}>
              Thanh toán
            </Button>
          )}
          {canManageNhaXe && <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />}
          {canManageNhaXe && (
            <Popconfirm title="Xac nhan xoa?" onConfirm={() => onDelete(record)}>
              <Button danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Quan ly Nha xe"
      extra={
        <Space>
          <Input.Search
            placeholder="Tìm kiếm..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          {canManageNhaXe && (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Them moi
            </Button>
          )}
        </Space>
      }
    >
      <Table rowKey="MaNhaXe" loading={loading} columns={columns} dataSource={filteredData} />

      <Modal
        title={editing ? 'Cap nhat nha xe' : 'Them nha xe'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="TenNhaXe" label="Ten nha xe" rules={[{ required: true, message: 'Nhap ten nha xe' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="DiaChiTruSo" label="Dia chi tru so">
            <Input />
          </Form.Item>
          <Form.Item name="SoDienThoai" label="So dien thoai">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Thanh toán công nợ"
        open={!!thanhToanNhaXeId}
        onCancel={() => setThanhToanNhaXeId(null)}
        onOk={onSubmitThanhToan}
      >
        <Form form={thanhToanForm} layout="vertical">
          <Form.Item
            name="soTien"
            label="Số tiền thanh toán (VNĐ)"
            rules={[{ required: true, message: 'Nhập số tiền hợp lệ' }]}
          >
            <Input type="number" min={1} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default NhaXePage;
