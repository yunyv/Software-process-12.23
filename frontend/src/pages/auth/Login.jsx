import React, { useState } from 'react';
import { Form, Input, Button, Radio, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Text } = Typography;

export default function Login() {
  const [form] = Form.useForm();
  const [loginType, setLoginType] = useState('ADMIN');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await login(values, loginType === 'ADMIN' ? 'ADMIN' : 'READER');
      message.success('登录成功');
      navigate(loginType === 'ADMIN' ? '/dashboard' : '/reader/dashboard');
    } catch (error) {
      message.error(error.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">图书借阅管理系统</h1>
        <p className="login-subtitle">LIBRARY BORROWING SYSTEM</p>

        <Radio.Group
          value={loginType}
          onChange={(e) => setLoginType(e.target.value)}
          style={{ width: '100%', marginBottom: 24 }}
          buttonStyle="solid"
        >
          <Radio.Button value="ADMIN" style={{ width: '50%', textAlign: 'center' }}>
            管理员登录
          </Radio.Button>
          <Radio.Button value="reader" style={{ width: '50%', textAlign: 'center' }}>
            读者登录
          </Radio.Button>
        </Radio.Group>

        <Form form={form} layout="vertical" onFinish={onFinish}>
          {loginType === 'ADMIN' ? (
            <>
              <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item name="cardNumber" rules={[{ required: true, message: '请输入借阅卡号' }]}>
                <Input prefix={<UserOutlined />} placeholder="借阅卡号" size="large" />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
              </Form.Item>
            </>
          )}

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登 录
            </Button>
          </Form.Item>
        </Form>


      </div>
    </div>
  );
}
