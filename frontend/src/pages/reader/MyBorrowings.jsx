import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Typography, Space, Button, Spin, message, Tabs, Modal, Divider } from 'antd';
import { ReloadOutlined, DollarOutlined } from '@ant-design/icons';
import { borrowsApi } from '../../api/borrows';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function MyBorrowings() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [payingRecord, setPayingRecord] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await borrowsApi.getMyBorrows();
      setRecords(res.data.data.records);
    } catch (error) {
      message.error('获取借阅记录失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [user.id]);

  const handleRenew = async (record) => {
    try {
      await borrowsApi.renew(record.id);
      message.success('续借成功');
      fetchRecords();
    } catch (error) {
      message.error(error.response?.data?.message || '续借失败');
    }
  };

  const handlePayFine = (record) => {
    setPayingRecord(record);
    setPayModalVisible(true);
  };

  const confirmPayFine = async () => {
    if (!payingRecord) return;
    try {
      await borrowsApi.payFine(payingRecord.id);
      message.success('罚款缴纳成功');
      setPayModalVisible(false);
      setPayingRecord(null);
      fetchRecords();
    } catch (error) {
      message.error(error.response?.data?.message || '罚款缴纳失败');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'BORROWED': return 'blue';
      case 'RETURNED': return 'green';
      case 'OVERDUE': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'BORROWED': return '借出中';
      case 'RETURNED': return '已归还';
      case 'OVERDUE': return '超期';
      default: return status;
    }
  };

  const columns = [
    {
      title: '图书',
      dataIndex: ['bookCopy', 'book', 'title'],
      key: 'title',
      ellipsis: true,
    },
    {
      title: '借阅日期',
      dataIndex: 'borrowDate',
      key: 'borrowDate',
      width: 110,
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '应还日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 110,
      render: (date) => {
        const isOverdue = dayjs(date).isBefore(dayjs());
        return (
          <Space>
            <span style={{ color: isOverdue ? '#c45c5c' : undefined }}>
              {dayjs(date).format('YYYY-MM-DD')}
            </span>
            {isOverdue && <Tag color="red">超期</Tag>}
          </Space>
        );
      },
    },
    {
      title: '续借次数',
      dataIndex: 'renewCount',
      key: 'renewCount',
      width: 90,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: '罚款',
      dataIndex: 'fineAmount',
      key: 'fineAmount',
      width: 80,
      render: (amount) => (amount > 0 ? `¥${amount.toFixed(2)}` : '-'),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => {
        const canRenew = record.status === 'BORROWED' &&
          record.renewCount < (user.category?.maxRenewTimes || 0);
        const hasUnpaidFine = record.fineAmount > 0 && !record.finePaid;

        return (
          <Space split={<Divider type="vertical" />}>
            <Button
              type="link"
              size="small"
              disabled={!canRenew}
              onClick={() => handleRenew(record)}
            >
              续借
            </Button>
            {hasUnpaidFine && (
              <Button
                type="link"
                size="small"
                danger
                icon={<DollarOutlined />}
                onClick={() => handlePayFine(record)}
              >
                缴费 ¥{record.fineAmount.toFixed(2)}
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  const activeRecords = records.filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE');
  const returnedRecords = records.filter((r) => r.status === 'RETURNED');

  const tabItems = [
    {
      key: 'active',
      label: `当前借阅 (${activeRecords.length})`,
      children: (
        <Table
          dataSource={activeRecords}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无借阅中的图书' }}
        />
      ),
    },
    {
      key: 'history',
      label: `历史记录 (${returnedRecords.length})`,
      children: (
        <Table
          dataSource={returnedRecords}
          columns={columns.filter((col) => col.key !== 'action')}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="small"
          locale={{ emptyText: '暂无历史记录' }}
        />
      ),
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={4}>我的借阅</Title>
            <Text type="secondary">查看和管理您的借阅记录</Text>
          </div>
          <Button icon={<ReloadOutlined />} onClick={fetchRecords}>
            刷新
          </Button>
        </div>
      </div>

      <Card>
        <Tabs items={tabItems} />
      </Card>

      {/* 缴费确认弹窗 */}
      <Modal
        title="缴纳罚款"
        open={payModalVisible}
        onCancel={() => {
          setPayModalVisible(false);
          setPayingRecord(null);
        }}
        onOk={confirmPayFine}
        okText="确认缴纳"
        cancelText="取消"
      >
        {payingRecord && (
          <div>
            <p>您确定要缴纳以下罚款吗？</p>
            <Card size="small" style={{ background: '#f5f5f5' }}>
              <p><strong>图书：</strong>{payingRecord.bookCopy?.book?.title}</p>
              <p><strong>罚款金额：</strong>¥{payingRecord.fineAmount.toFixed(2)}</p>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
}
