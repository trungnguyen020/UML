import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      message.success('Dang nhap thanh cong');
      const target = location.state?.from?.pathname || '/dashboard';
      navigate(target, { replace: true });
    } catch (error) {
      message.error(error.message || 'Dang nhap that bai');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #f0f5ff 0%, #d6e4ff 100%)',
      }}
    >
      <Card title="Dang nhap he thong Ben Xe Mien Dong" style={{ width: 420 }}>
        <Typography.Paragraph type="secondary">
          Vui long dang nhap de tiep tuc
        </Typography.Paragraph>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Ten dang nhap"
            name="username"
            rules={[{ required: true, message: 'Nhap ten dang nhap' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Nhap ten dang nhap" />
          </Form.Item>

          <Form.Item
            label="Mat khau"
            name="password"
            rules={[{ required: true, message: 'Nhap mat khau' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Nhap mat khau" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button block type="primary" htmlType="submit" loading={loading}>
              Dang nhap
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default LoginPage;
