import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  InputNumber,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import {
  createLichTrinh,
  deleteLichTrinh,
  getKhuVucBen,
  getLichTrinh,
  getTaiXe,
  getTuyenXe,
  getXeKhach,
  updateLichTrinh,
  getPhuXe,
} from '../api';
import { useAuth } from '../AuthContext';
import { getUserRoleKey, ROLE_KEYS } from '../roles';

function LichTrinhPage() {
  const { user } = useAuth();
  const roleKey = getUserRoleKey(user);
  const canManageSchedule = [ROLE_KEYS.ADMIN, ROLE_KEYS.DIEU_HANH].includes(roleKey);
  const canConfirmOutOnly = roleKey === ROLE_KEYS.BAO_VE;

  const [data, setData] = useState([]);
  const [xeList, setXeList] = useState([]);
  const [tuyenList, setTuyenList] = useState([]);
  const [khuVucList, setKhuVucList] = useState([]);
  const [taiXeList, setTaiXeList] = useState([]);
  const [phuXeList, setPhuXeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filteredData = data.filter(item => 
    (item.BienSo || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenNhaXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenTuyen || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenTaiXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenPhuXe || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TenKhuVuc || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.TinhTrangDieuHanh || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.MaLichTrinh || '').toString().includes(searchText)
  );

  const loadData = async () => {
    setLoading(true);
    try {
      if (canManageSchedule) {
        const [lich, xe, tuyen, khuVuc, taiXe, phuXe] = await Promise.all([
          getLichTrinh(),
          getXeKhach(),
          getTuyenXe(),
          getKhuVucBen(),
          getTaiXe(),
          getPhuXe(),
        ]);
        setData(lich);
        setXeList(xe);
        setTuyenList(tuyen);
        setKhuVucList(khuVuc);
        setTaiXeList(taiXe);
        setPhuXeList(phuXe || []);
        return;
      }

      const lich = await getLichTrinh();
      setData(lich);
      setXeList([]);
      setTuyenList([]);
      setKhuVucList([]);
      setTaiXeList([]);
      setPhuXeList([]);
    } finally {
      setLoading(false);
    }
  };

  const selectedMaXe = Form.useWatch('MaXe', form);
  
  const selectedXe = useMemo(() => {
    if (!selectedMaXe) return null;
    return xeList.find((x) => x.MaXe === selectedMaXe);
  }, [selectedMaXe, xeList]);

  const selectedNhaXeId = selectedXe ? selectedXe.MaNhaXe : null;

  const filteredTaiXeList = useMemo(() => {
    if (!selectedNhaXeId) return taiXeList;
    return taiXeList.filter((x) => x.MaNhaXe === selectedNhaXeId);
  }, [selectedNhaXeId, taiXeList]);

  const filteredPhuXeList = useMemo(() => {
    if (!selectedNhaXeId) return phuXeList;
    return phuXeList.filter((x) => x.MaNhaXe === selectedNhaXeId);
  }, [selectedNhaXeId, phuXeList]);

  useEffect(() => {
    loadData();
  }, [canManageSchedule]);

  const statusOptions = [
    'Cho xac nhan',
    'Sap vao ben',
    'Da vao ben',
    'Dang don khach',
    'Da xuat ben',
  ];

  const tagColor = useMemo(
    () => ({
      'Cho xac nhan': 'default',
      'Sap vao ben': 'blue',
      'Da vao ben': 'green',
      'Dang don khach': 'gold',
      'Da xuat ben': 'purple',
    }),
    []
  );

  const openCreate = () => {
    if (!canManageSchedule) {
      message.warning('Ban khong co quyen them lich trinh');
      return;
    }
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    if (!canManageSchedule) {
      message.warning('Ban khong co quyen cap nhat lich trinh');
      return;
    }
    setEditing(record);
    form.setFieldsValue({
      ...record,
      ThoiGianDuKienVaoBen: record.ThoiGianDuKienVaoBen ? dayjs(record.ThoiGianDuKienVaoBen) : null,
    });
    setOpen(true);
  };

  const handleXeChange = () => {
    form.setFieldsValue({ MaTaiXe: undefined, MaPhuXe: undefined });
  };

  const handleSave = async (values) => {
    if (!canManageSchedule) {
      message.warning('Ban khong co quyen thao tac lich trinh');
      return;
    }

    const payload = {
      ...values,
      MaNVDieuHanh: user?.MaNV,
      ThoiGianDuKienVaoBen: values.ThoiGianDuKienVaoBen
        ? values.ThoiGianDuKienVaoBen.format('YYYY-MM-DD HH:mm:ss')
        : null,
    };

    try {
      if (editing) {
        await updateLichTrinh(editing.MaLichTrinh, payload);
        message.success('Cap nhat thanh cong');
      } else {
        await createLichTrinh(payload);
        message.success('Them thanh cong');
      }
      setOpen(false);
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Thao tac that bai');
    }
  };

  const onSubmit = async () => {
    const values = await form.validateFields();

    if (selectedXe && values.SoKhach > selectedXe.TrongTai) {
      Modal.confirm({
        title: 'Cảnh báo quá tải',
        content: `Số khách di chuyển (${values.SoKhach}) đang vượt quá sức chứa tối đa của chiếc xe này (${selectedXe.TrongTai} chỗ). Bạn có chắc chắn muốn lưu lại không?`,
        okText: 'Vẫn lưu',
        cancelText: 'Hủy bỏ',
        onOk: () => handleSave(values)
      });
    } else {
      handleSave(values);
    }
  };

  const onDelete = async (record) => {
    if (!canManageSchedule) {
      message.warning('Ban khong co quyen xoa lich trinh');
      return;
    }

    try {
      await deleteLichTrinh(record.MaLichTrinh);
      message.success('Xoa thanh cong');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong xoa duoc');
    }
  };

  const onConfirmOutOfYard = async (record) => {
    try {
      await updateLichTrinh(record.MaLichTrinh, { TinhTrangDieuHanh: 'Da xuat ben' });
      message.success('Da xac nhan xe ra bai');
      loadData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Khong cap nhat duoc trang thai');
    }
  };

  const activeVehicleSet = useMemo(() => {
    const active = new Set();
    data.forEach((item) => {
      if (item?.MaXe && item?.TinhTrangDieuHanh !== 'Da xuat ben') {
        active.add(item.MaXe);
      }
    });
    return active;
  }, [data]);

  const xeOptions = useMemo(() => {
    if (!canManageSchedule) return [];

    return xeList
      .filter((x) => {
        if (editing?.MaXe && x.MaXe === editing.MaXe) {
          return true;
        }
        return !activeVehicleSet.has(x.MaXe);
      })
      .map((x) => ({ value: x.MaXe, label: `${x.BienSo} - ${x.TenNhaXe || ''}` }));
  }, [canManageSchedule, xeList, editing, activeVehicleSet]);

  const columns = [
    { title: 'Ma', dataIndex: 'MaLichTrinh' },
    { title: 'Bien so', dataIndex: 'BienSo' },
    { title: 'Nha xe', dataIndex: 'TenNhaXe' },
    { title: 'Tuyen', dataIndex: 'TenTuyen' },
    { title: 'Tai xe', dataIndex: 'TenTaiXe', render: (v) => v || '-' },
    { title: 'Phu xe', dataIndex: 'TenPhuXe', render: (v) => v || '-' },
    { title: 'Khu vuc', dataIndex: 'TenKhuVuc' },
    {
      title: 'Giờ dự kiến',
      dataIndex: 'ThoiGianDuKienVaoBen',
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '-'),
    },
    { 
      title: 'Số khách', 
      dataIndex: 'SoKhach', 
      render: (v, record) => {
        const xe = xeList.find(x => x.MaXe === record.MaXe);
        if (xe && v > xe.TrongTai) {
          return <Tag color="red" title={`Sức chứa xe: ${xe.TrongTai}`}>{v}</Tag>;
        }
        return v || 0;
      }
    },
    {
      title: 'Trạng thái',
      dataIndex: 'TinhTrangDieuHanh',
      render: (v) => <Tag color={tagColor[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Hanh dong',
      render: (_, record) => {
        if (canManageSchedule) {
          return (
            <Space>
              <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
              <Popconfirm title="Xac nhan xoa?" onConfirm={() => onDelete(record)}>
                <Button danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </Space>
          );
        }

        if (canConfirmOutOnly) {
          const isDone = record.TinhTrangDieuHanh === 'Da xuat ben';
          return (
            <Button type="primary" disabled={isDone} onClick={() => onConfirmOutOfYard(record)}>
              {isDone ? 'Da ra bai' : 'Xac nhan da ra bai'}
            </Button>
          );
        }

        return null;
      },
    },
  ];

  return (
    <Card
      title="Quan ly Lich trinh"
      extra={
        <Space>
          <Input.Search
            placeholder="Tìm kiếm..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          {canManageSchedule && (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Them moi
            </Button>
          )}
        </Space>
      }
    >
      <Table rowKey="MaLichTrinh" loading={loading} columns={columns} dataSource={filteredData} />

      {canManageSchedule && (
        <Modal
          title={editing ? 'Cap nhat lich trinh' : 'Them lich trinh'}
          open={open}
          onCancel={() => setOpen(false)}
          onOk={onSubmit}
          width={720}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="MaXe" label="Xe" rules={[{ required: true, message: 'Chon xe' }]}>
              <Select showSearch optionFilterProp="label" onChange={handleXeChange} options={xeOptions} />
            </Form.Item>

          <Form.Item name="MaTuyen" label="Tuyen" rules={[{ required: true, message: 'Chon tuyen' }]}>
            <Select options={tuyenList.map((x) => ({ value: x.MaTuyen, label: x.TenTuyen }))} />
          </Form.Item>

          <Form.Item
            name="MaKhuVucDonKhach"
            label="Khu vuc don khach"
            rules={[{ required: true, message: 'Chon khu vuc' }]}
          >
            <Select options={khuVucList.map((x) => ({ value: x.MaKhuVuc, label: x.TenKhuVuc }))} />
          </Form.Item>

          <Form.Item name="MaTaiXe" label="Tai xe">
            <Select
              allowClear
              placeholder={filteredTaiXeList.length ? 'Chon tai xe' : 'Chưa có tài xế, hãy thêm trong Nhân sự'}
              options={filteredTaiXeList.map((x) => ({ value: x.MaNS, label: x.HoTen }))}
            />
          </Form.Item>

          <Form.Item name="MaPhuXe" label="Phu xe">
            <Select
              allowClear
              placeholder={filteredPhuXeList.length ? 'Chon phu xe' : 'Chưa có phụ xe, hãy thêm trong Nhân sự'}
              options={filteredPhuXeList.map((x) => ({ value: x.MaNS, label: x.HoTen }))}
            />
          </Form.Item>

          <Form.Item
            name="ThoiGianDuKienVaoBen"
            label="Thoi gian du kien vao ben"
            rules={[{ required: true, message: 'Chon thoi gian' }]}
          >
            <DatePicker showTime style={{ width: '100%' }} format="DD/MM/YYYY HH:mm" />
          </Form.Item>

          <Form.Item name="TinhTrangDieuHanh" label="Trang thai">
            <Select options={statusOptions.map((x) => ({ value: x, label: x }))} />
          </Form.Item>

          <Form.Item name="SoKhach" label="Số lượng khách di chuyển">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

            <Form.Item name="GhiChu" label="Ghi chu">
              <Input.TextArea rows={3} />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </Card>
  );
}

export default LichTrinhPage;
