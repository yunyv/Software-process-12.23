import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Badge, Typography, Space, Button } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  BookOutlined,
  TeamOutlined,
  SwapOutlined,
  BarChartOutlined,
  FileSearchOutlined,
  RollbackOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const adminMenuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
  { key: '/books', icon: <BookOutlined />, label: '图书管理' },
  { key: '/readers', icon: <TeamOutlined />, label: '读者管理' },
  { key: '/borrows', icon: <SwapOutlined />, label: '借阅管理' },
  { key: '/statistics', icon: <BarChartOutlined />, label: '统计报表' },
];

const readerMenuItems = [
  { key: '/reader/dashboard', icon: <DashboardOutlined />, label: '我的仪表盘' },
  { key: '/reader/catalog', icon: <FileSearchOutlined />, label: '图书检索' },
  { key: '/reader/borrowings', icon: <BookOutlined />, label: '我的借阅' },
  { key: '/reader/return', icon: <RollbackOutlined />, label: '归还图书' },
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, role } = useAuth();

  const menuItems = role === 'ADMIN' ? adminMenuItems : readerMenuItems;

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ borderRight: '1px solid #e5e5e0' }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #e5e5e0',
          }}
        >
          {collapsed ? (
            <BookOutlined style={{ fontSize: 24, color: '#3b4b6b' }} />
          ) : (
            <Text strong style={{ fontSize: 18, color: '#3b4b6b', letterSpacing: 2 }}>
              LIBRARY
            </Text>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 'none' }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e5e5e0',
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />
          <Space size={16}>
            <Badge count={0} size="small">
              <Button type="text" icon={<UserOutlined />} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#3b4b6b' }} />
                <Text>{user?.name || user?.username}</Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: '#faf9f7',
            minHeight: 280,
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
