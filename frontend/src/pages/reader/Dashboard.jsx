import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Space, Tag, Spin, Button } from 'antd';
import {
  BookOutlined, ClockCircleOutlined, ExclamationCircleOutlined, ReloadOutlined,
} from '@ant-design/icons';
import { borrowsApi } from '../../api/borrows';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function ReaderDashboard() {
  const { user } = useAuth();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await borrowsApi.checkStatus(user.id);
      setStatus(res.data.data);
    } catch (error) {
      console.error('获取状态失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [user.id]);

  const activeRecords = status?.recentRecords?.filter(
    (r) => r.status === 'BORROWED' || r.status === 'OVERDUE'
  ) || [];

  const columns = [
    {
      title: '图书',
      dataIndex: ['bookCopy', 'book', 'title'],
      key: 'title',
      ellipsis: true,
    },
    {
      title: '应还日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => {
        const isOverdue = dayjs(date).isBefore(dayjs());
        return (
          <Space>
            <span>{dayjs(date).format('YYYY-MM-DD')}</span>
            {isOverdue && <Tag color="red">超期</Tag>}
          </Space>
        );
      },
    },
    {
      title: '续借次数',
      dataIndex: 'renewCount',
      key: 'renewCount',
      render: (count, record) => `${count}/${status?.reader?.category?.maxRenewTimes || 0}`,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          disabled={record.renewCount >= (status?.reader?.category?.maxRenewTimes || 0)}
          onClick={async () => {
            try {
              await borrowsApi.renew(record.id);
              message.success('续借成功');
              fetchStatus();
            } catch (error) {
              message.error(error.response?.data?.message || '续借失败');
            }
          }}
        >
          续借
        </Button>
      ),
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
        <Title level={4}>我的仪表盘</Title>
        <Text type="secondary">欢迎, {user?.name}</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="当前借阅"
              value={status?.activeBorrows || 0}
              suffix={`/ ${status?.reader?.category?.maxBorrowCount || 0}`}
              prefix={<BookOutlined style={{ color: '#3b4b6b' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="可借天数"
              value={status?.reader?.category?.maxBorrowDays || 0}
              prefix={<ClockCircleOutlined style={{ color: '#4a7c59' }} />}
              suffix="天"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="借阅状态"
              value={status?.canBorrow ? '正常' : '受限'}
              valueStyle={{ color: status?.canBorrow ? '#4a7c59' : '#c45c5c' }}
              prefix={status?.canBorrow ? <BookOutlined /> : <ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {!status?.canBorrow && status?.reasons?.length > 0 && (
        <Card title="借阅受限原因" style={{ marginTop: 24 }} bordered={false}>
          {status.reasons.map((reason, index) => (
            <Tag key={index} color="red">{reason}</Tag>
          ))}
        </Card>
      )}

      <Card
        title="当前借阅"
        style={{ marginTop: 24 }}
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchStatus}>
            刷新
          </Button>
        }
      >
        {activeRecords.length > 0 ? (
          <Table
            dataSource={activeRecords}
            columns={columns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <Text type="secondary">暂无借阅记录</Text>
          </div>
        )}
      </Card>
    </div>
  );
}
