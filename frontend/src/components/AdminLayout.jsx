import {
  ApartmentOutlined,
  BarChartOutlined,
  CarOutlined,
  DashboardOutlined,
  EnvironmentOutlined,
  LogoutOutlined,
  ScheduleOutlined,
  TruckOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Layout, Menu, Space, Typography } from 'antd';
import { useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { getUserRoleKey, ROLE_KEYS } from '../roles';

const { Header, Sider, Content } = Layout;

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const roleKey = getUserRoleKey(user);

  const allowedMenuKeysByRole = {
    [ROLE_KEYS.ADMIN]: [
      '/dashboard',
      '/nha-xe',
      '/nhan-su',
      '/nhan-vien',
      '/xe-khach',
      '/tuyen-xe',
      '/lich-trinh',
      '/so-do-bai',
      '/thong-ke',
    ],
    [ROLE_KEYS.DIEU_HANH]: ['/lich-trinh'],
    [ROLE_KEYS.BAO_VE]: ['/lich-trinh'],
    [ROLE_KEYS.THU_NGAN]: ['/nha-xe'],
    [ROLE_KEYS.GIAM_SAT]: ['/xe-khach', '/lich-trinh'],
  };

  const menuItems = useMemo(() => {
    const allItems = [
      { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
      { key: '/nha-xe', icon: <ApartmentOutlined />, label: 'Quan ly Nha xe' },
      { key: '/nhan-su', icon: <UserOutlined />, label: 'Quan ly Nhan su' },
      { key: '/nhan-vien', icon: <UserOutlined />, label: 'Quan ly Nhan vien' },
      { key: '/xe-khach', icon: <CarOutlined />, label: 'Quan ly Xe' },
      { key: '/tuyen-xe', icon: <TruckOutlined />, label: 'Quan ly Tuyen' },
      { key: '/lich-trinh', icon: <ScheduleOutlined />, label: 'Quan ly Lich trinh' },
      { key: '/so-do-bai', icon: <EnvironmentOutlined />, label: 'So do bai' },
      { key: '/thong-ke', icon: <BarChartOutlined />, label: 'Thong ke' },
    ];

    const allowed = allowedMenuKeysByRole[roleKey] || [];
    return allItems.filter((item) => allowed.includes(item.key));
  }, [roleKey]);

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={260} theme="dark">
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, padding: 20 }}>Ben Xe Mien Dong</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingInline: 24,
          }}
        >
          <Typography.Title level={4} style={{ margin: 0 }}>
            He thong dieu hanh
          </Typography.Title>

          <Space>
            <Avatar icon={<UserOutlined />} />
            <Typography.Text>{user?.HoTen || 'Nguoi dung'}</Typography.Text>
            <Button icon={<LogoutOutlined />} onClick={onLogout}>
              Dang xuat
            </Button>
          </Space>
        </Header>

        <Content style={{ margin: 16 }}>
          <div style={{ background: '#fff', minHeight: 'calc(100vh - 120px)', padding: 16 }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default AdminLayout;
