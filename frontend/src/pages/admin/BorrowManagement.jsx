import React, { useEffect, useState } from 'react';
import {
  Table, Card, Tag, Space, Button, Modal, Input, Select, message, Row, Col, Typography, Form,
} from 'antd';
import { SwapOutlined, ReloadOutlined } from '@ant-design/icons';
import { borrowsApi } from '../../api/borrows';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text } = Typography;

export default function BorrowManagement() {
  const [records, setRecords] = useState({ records: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [borrowModal, setBorrowModal] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [borrowForm] = Form.useForm();
  const [returnForm] = Form.useForm();

  const fetchRecords = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await borrowsApi.list({ page, pageSize });
      setRecords(res.data.data);
    } catch (error) {
      message.error('获取借阅记录失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleBorrow = async (values) => {
    try {
      await borrowsApi.borrow(values);
      message.success('借书成功');
      setBorrowModal(false);
      borrowForm.resetFields();
      fetchRecords();
    } catch (error) {
      message.error(error.response?.data?.message || '借书失败');
    }
  };

  const handleReturn = async (values) => {
    try {
      await borrowsApi.return(values);
      message.success('还书成功');
      setReturnModal(false);
      returnForm.resetFields();
      fetchRecords();
    } catch (error) {
      message.error(error.response?.data?.message || '还书失败');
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
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '读者',
      key: 'reader',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span>{record.reader?.name}</span>
          <span style={{ fontSize: 12, color: '#999' }}>{record.reader?.cardNumber}</span>
        </Space>
      ),
    },
    {
      title: '图书',
      key: 'book',
      ellipsis: true,
      render: (_, record) => record.bookCopy?.book?.title,
    },
    {
      title: '条码',
      dataIndex: ['bookCopy', 'barcode'],
      key: 'barcode',
      width: 120,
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
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>借阅管理</h2>
            <Text type="secondary">借书、还书、续借操作</Text>
          </div>
          <Space>
            <Button icon={<SwapOutlined />} onClick={() => setReturnModal(true)}>
              还书
            </Button>
            <Button type="primary" icon={<SwapOutlined />} onClick={() => setBorrowModal(true)}>
              借书
            </Button>
          </Space>
        </div>
      </div>

      <Card>
        <Table
          dataSource={records.records}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: records.page,
            pageSize: records.pageSize,
            total: records.total,
            onChange: fetchRecords,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      {/* 借书弹窗 */}
      <Modal
        title="借书"
        open={borrowModal}
        onCancel={() => setBorrowModal(false)}
        footer={null}
      >
        <Form form={borrowForm} layout="vertical" onFinish={handleBorrow}>
          <Form.Item name="readerId" label="读者卡号" rules={[{ required: true }]}>
            <Input placeholder="请输入读者卡号" />
          </Form.Item>
          <Form.Item name="bookCopyId" label="图书条码" rules={[{ required: true }]}>
            <Input placeholder="请输入图书条码" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setBorrowModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit">确认借书</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 还书弹窗 */}
      <Modal
        title="还书"
        open={returnModal}
        onCancel={() => setReturnModal(false)}
        footer={null}
      >
        <Form form={returnForm} layout="vertical" onFinish={handleReturn}>
          <Form.Item name="bookCopyId" label="图书条码" rules={[{ required: true }]}>
            <Input placeholder="请输入图书条码" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setReturnModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit">确认还书</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
