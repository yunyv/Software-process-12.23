import React, { useEffect, useState } from 'react';
import {
  Table, Card, Tag, Space, Button, Modal, Input, Select, message, Row, Col, Typography, Form, Tabs, Divider,
} from 'antd';
import { SwapOutlined, ReloadOutlined, SearchOutlined, DollarOutlined } from '@ant-design/icons';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { borrowsApi } from '../../api/borrows';
import { statsApi } from '../../api/stats';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text } = Typography;

const COLORS = ['#3b4b6b', '#4a7c59', '#d4a574', '#c45c5c', '#5c8dbf', '#7c6ca8', '#45b0aa', '#e8a87c'];

export default function BorrowManagement() {
  const [records, setRecords] = useState({ records: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [borrowModal, setBorrowModal] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [payingRecord, setPayingRecord] = useState(null);
  const [searchType, setSearchType] = useState('reader');
  const [searchText, setSearchText] = useState('');
  const [categoryData, setCategoryData] = useState([]);
  const [hotBooks, setHotBooks] = useState([]);
  const [borrowForm] = Form.useForm();
  const [returnForm] = Form.useForm();

  const fetchRecords = async (page = 1, pageSize = 10, params = {}) => {
    setLoading(true);
    try {
      const res = await borrowsApi.list({ page, pageSize, ...params });
      setRecords(res.data.data);
    } catch (error) {
      message.error('获取借阅记录失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const [categoryRes, hotBooksRes] = await Promise.all([
        statsApi.categoryStats(),
        statsApi.hotBooks(10),
      ]);
      setCategoryData(categoryRes.data.data || []);
      setHotBooks(hotBooksRes.data.data || []);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  const handleSearch = () => {
    const params = {};
    if (searchType === 'reader') {
      params.readerCardOrName = searchText;
    } else if (searchType === 'book') {
      params.bookTitle = searchText;
    } else if (searchType === 'barcode') {
      params.bookCopyBarcode = searchText;
    }
    fetchRecords(1, 10, params);
  };

  const handleReset = () => {
    setSearchText('');
    setSearchType('reader');
    fetchRecords(1, 10, {});
  };

  useEffect(() => {
    fetchRecords();
    fetchStats();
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
      width: 90,
      render: (amount, record) => {
        const hasUnpaidFine = amount > 0 && !record.finePaid;
        return (
          <Space>
            <span>{amount > 0 ? `¥${amount.toFixed(2)}` : '-'}</span>
            {hasUnpaidFine && (
              <Button
                type="link"
                size="small"
                danger
                icon={<DollarOutlined />}
                onClick={() => handlePayFine(record)}
              />
            )}
          </Space>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 60,
      render: (_, record) => {
        const hasUnpaidFine = record.fineAmount > 0 && !record.finePaid;
        if (hasUnpaidFine) {
          return (
            <Button
              type="link"
              size="small"
              danger
              icon={<DollarOutlined />}
              onClick={() => handlePayFine(record)}
            />
          );
        }
        return null;
      },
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
        <div className="search-bar" style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col>
              <Select value={searchType} onChange={setSearchType} style={{ width: 120 }}>
                <Option value="reader">按读者</Option>
                <Option value="book">按图书</Option>
                <Option value="barcode">按条码</Option>
              </Select>
            </Col>
            <Col>
              <Input
                placeholder={searchType === 'reader' ? "输入读者卡号或姓名" : "输入图书名称或条码"}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={handleSearch}
                style={{ width: 200 }}
              />
            </Col>
            <Col>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                搜索
              </Button>
            </Col>
            <Col>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Col>
          </Row>
        </div>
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

      {/* 统计区域 */}
      <Card style={{ marginTop: 16 }} title="借阅统计">
        <Tabs
          defaultActiveKey="category"
          items={[
            {
              key: 'category',
              label: '按类别统计',
              children: (
                <div style={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ),
            },
            {
              key: 'hotbooks',
              label: '热门图书TOP10',
              children: (
                <Table
                  dataSource={hotBooks}
                  columns={[
                    { title: '排名', key: 'rank', width: 60, render: (_, __, index) => index + 1 },
                    { title: '书名', dataIndex: ['book', 'title'], key: 'title', ellipsis: true },
                    { title: '作者', dataIndex: ['book', 'author'], key: 'author', width: 100 },
                    { title: 'ISBN', dataIndex: ['book', 'isbn'], key: 'isbn', width: 140 },
                    { title: '借阅次数', dataIndex: 'borrowCount', key: 'count', width: 100 },
                  ]}
                  rowKey={(record) => record.bookId}
                  pagination={false}
                  size="small"
                />
              ),
            },
          ]}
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
              <p><strong>读者：</strong>{payingRecord.reader?.name} ({payingRecord.reader?.cardNumber})</p>
              <p><strong>图书：</strong>{payingRecord.bookCopy?.book?.title}</p>
              <p><strong>罚款金额：</strong>¥{payingRecord.fineAmount.toFixed(2)}</p>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
}
