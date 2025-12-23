import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Space, Spin } from 'antd';
import {
  BookOutlined,
  TeamOutlined,
  SwapOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { statsApi } from '../../api/stats';
import { borrowsApi } from '../../api/borrows';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, overdueRes] = await Promise.all([
          statsApi.overview(),
          borrowsApi.getOverdue(),
        ]);
        setOverview(overviewRes.data.data);
        setOverdue(overdueRes.data.data);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const overdueColumns = [
    {
      title: '读者',
      dataIndex: ['reader', 'name'],
      key: 'readerName',
    },
    {
      title: '图书',
      dataIndex: ['bookCopy', 'book', 'title'],
      key: 'bookTitle',
      ellipsis: true,
    },
    {
      title: '应还日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '罚款金额',
      dataIndex: 'fineAmount',
      key: 'fineAmount',
      render: (amount) => `¥${amount.toFixed(2)}`,
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <Title level={4}>仪表盘</Title>
        <Text type="secondary">系统概览与快速统计</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="图书总数"
              value={overview?.totalBooks || 0}
              prefix={<BookOutlined style={{ color: '#3b4b6b' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="今日借阅"
              value={overview?.totalBorrowsToday || 0}
              prefix={<SwapOutlined style={{ color: '#4a7c59' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="活跃读者"
              value={overview?.activeReaders || 0}
              prefix={<TeamOutlined style={{ color: '#5c8dbf' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="超期未还"
              value={overview?.overdueCount || 0}
              prefix={<ExclamationCircleOutlined style={{ color: '#c45c5c' }} />}
              valueStyle={{ color: overview?.overdueCount > 0 ? '#c45c5c' : undefined }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="超期记录" style={{ marginTop: 24 }}>
        {overdue.length > 0 ? (
          <Table
            dataSource={overdue}
            columns={overdueColumns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <Text type="secondary">暂无超期记录</Text>
          </div>
        )}
      </Card>
    </div>
  );
}
