import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Modal, Popconfirm, Space, Table, message } from 'antd';
import { useEffect, useState } from 'react';
import { createTuyenXe, deleteTuyenXe, getTuyenXe, updateTuyenXe } from '../api';

function TuyenXePage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filteredData = data.filter(item => 
    (item.TenTuyen || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.DiemDi || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.DiemDen || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.HanhTrinhNgan || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.MaTuyen || '').toString().includes(searchText)
  );

  const loadData = async () => {
    setLoading(true);
    try {
      setData(await getTuyenXe());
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
        await updateTuyenXe(editing.MaTuyen, values);
        message.success('Cap nhat thanh cong');
      } else {
        await createTuyenXe(values);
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
      await deleteTuyenXe(record.MaTuyen);
      message.success('Xoa thanh cong');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong xoa duoc');
    }
  };

  const columns = [
    { title: 'Ma', dataIndex: 'MaTuyen' },
    { title: 'Ten tuyen', dataIndex: 'TenTuyen' },
    { title: 'Diem di', dataIndex: 'DiemDi' },
    { title: 'Diem den', dataIndex: 'DiemDen' },
    { title: 'Hanh trinh ngan', dataIndex: 'HanhTrinhNgan' },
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
      title="Quan ly Tuyen xe"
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
      <Table rowKey="MaTuyen" loading={loading} columns={columns} dataSource={filteredData} />

      <Modal
        title={editing ? 'Cap nhat tuyen xe' : 'Them tuyen xe'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="TenTuyen" label="Ten tuyen" rules={[{ required: true, message: 'Nhap ten tuyen' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="DiemDi" label="Diem di" rules={[{ required: true, message: 'Nhap diem di' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="DiemDen" label="Diem den" rules={[{ required: true, message: 'Nhap diem den' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="HanhTrinhNgan" label="Hanh trinh ngan">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default TuyenXePage;
