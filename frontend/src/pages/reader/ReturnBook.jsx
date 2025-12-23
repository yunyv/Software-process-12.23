import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Typography, Space, Alert, Result, Row, Col, Statistic, Tag, Divider, Modal, message, Table, Tabs } from 'antd';
import { ScanOutlined, CheckCircleOutlined, WarningOutlined, ReloadOutlined } from '@ant-design/icons';
import { borrowsApi } from '../../api/borrows';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

export default function ReturnBook() {
  const { user } = useAuth();
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [payFineModal, setPayFineModal] = useState(false);
  const [myBorrows, setMyBorrows] = useState([]);
  const [borrowsLoading, setBorrowsLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const inputRef = useRef(null);

  // 自动聚焦输入框
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // 获取当前借阅列表
  const fetchMyBorrows = async () => {
    setBorrowsLoading(true);
    try {
      const res = await borrowsApi.getMyBorrows();
      const activeRecords = res.data.data.records.filter(
        (r) => r.status === 'BORROWED' || r.status === 'OVERDUE'
      );
      setMyBorrows(activeRecords);
    } catch (err) {
      message.error('获取借阅记录失败');
    } finally {
      setBorrowsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBorrows();
  }, []);

  const handleReturn = async (bookCopyBarcode) => {
    const targetBarcode = bookCopyBarcode || barcode.trim();
    if (!targetBarcode) {
      setError('请输入图书条形码');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await borrowsApi.return({ bookCopyBarcode: targetBarcode });
      setResult({
        success: true,
        data: res.data.data,
        message: '还书成功'
      });
      setBarcode('');
      // 刷新借阅列表
      fetchMyBorrows();
      // 延迟聚焦以便用户再次扫描
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch (err) {
      const errorMsg = err.response?.data?.message || '还书失败，请检查条形码是否正确';
      setError(errorMsg);
      setResult({
        success: false,
        message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePayFine = async () => {
    if (!result?.data?.fineAmount || result.data.fineAmount <= 0) return;

    try {
      await borrowsApi.payFine(result.data.id);
      message.success('罚款缴纳成功');
      // 刷新借阅列表
      fetchMyBorrows();
      // 更新当前还书结果中的罚款状态
      setResult({
        ...result,
        data: {
          ...result.data,
          fineAmount: 0,
          finePaid: true
        }
      });
      setPayFineModal(false);
    } catch (err) {
      message.error(err.response?.data?.message || '罚款缴纳失败');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleReturn();
    }
  };

  const isOverdue = result?.data?.daysOverdue > 0;
  const hasFine = result?.data?.fineAmount > 0;

  // 筛选借阅记录
  const filteredBorrows = myBorrows.filter((record) => {
    const recordIsOverdue = dayjs(record.dueDate).isBefore(dayjs());
    if (filterType === 'overdue') return recordIsOverdue;
    if (filterType === 'not-overdue') return !recordIsOverdue;
    return true;
  });

  const borrowColumns = [
    {
      title: '图书名称',
      dataIndex: ['bookCopy', 'book', 'title'],
      key: 'title',
      ellipsis: true,
    },
    {
      title: '条形码',
      dataIndex: ['bookCopy', 'barcode'],
      key: 'barcode',
      width: 150,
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
          <Text style={{ color: isOverdue ? '#cf1322' : undefined }}>
            {dayjs(date).format('YYYY-MM-DD')}
            {isOverdue && <Tag color="red" style={{ marginLeft: 4 }}>超期</Tag>}
          </Text>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          onClick={() => handleReturn(record.bookCopy?.barcode)}
          loading={loading}
        >
          还书
        </Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'all',
      label: `全部 (${myBorrows.length})`,
      children: (
        <Table
          dataSource={filteredBorrows}
          columns={borrowColumns}
          rowKey="id"
          loading={borrowsLoading}
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无借阅中的图书' }}
        />
      ),
    },
    {
      key: 'not-overdue',
      label: `未逾期 (${myBorrows.filter((r) => !dayjs(r.dueDate).isBefore(dayjs())).length})`,
      children: (
        <Table
          dataSource={filteredBorrows}
          columns={borrowColumns}
          rowKey="id"
          loading={borrowsLoading}
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无未逾期图书' }}
        />
      ),
    },
    {
      key: 'overdue',
      label: (
        <span>
          逾期
          <Tag color="red" style={{ marginLeft: 4 }}>
            {myBorrows.filter((r) => dayjs(r.dueDate).isBefore(dayjs())).length}
          </Tag>
        </span>
      ),
      children: (
        <Table
          dataSource={filteredBorrows}
          columns={borrowColumns}
          rowKey="id"
          loading={borrowsLoading}
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无逾期图书' }}
        />
      ),
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <Title level={4}>归还图书</Title>
        <Text type="secondary">扫描图书条形码完成还书</Text>
      </div>

      {/* 扫描区域 */}
      <Card className="scan-card">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>图书条形码</Text>
            <Input
              ref={inputRef}
              prefix={<ScanOutlined />}
              placeholder="请扫描或输入图书条形码"
              size="large"
              value={barcode}
              onChange={(e) => {
                setBarcode(e.target.value);
                setError(null);
                setResult(null);
              }}
              onKeyPress={handleKeyPress}
              disabled={loading}
              autoFocus
            />
          </div>

          <Button
            type="primary"
            size="large"
            icon={<CheckCircleOutlined />}
            onClick={() => handleReturn()}
            loading={loading}
            block
          >
            确认还书
          </Button>

          {error && (
            <Alert
              type="error"
              message={error}
              showIcon
              closable
              onClose={() => setError(null)}
            />
          )}
        </Space>
      </Card>

      {/* 还书结果 */}
      {result && (
        <Card style={{ marginTop: 24 }} className="result-card">
          {result.success ? (
            <>
              <Result
                status="success"
                title="还书成功"
                subTitle={result.data.book?.title || '图书已归还'}
              />

              <Row gutter={16} style={{ marginTop: 24 }}>
                <Col xs={12} sm={6}>
                  <Statistic
                    title="应还日期"
                    value={dayjs(result.data.dueDate).format('YYYY-MM-DD')}
                    valueStyle={{ color: isOverdue ? '#cf1322' : undefined }}
                  />
                </Col>
                <Col xs={12} sm={6}>
                  <Statistic
                    title="实际归还"
                    value={dayjs(result.data.actualReturnDate).format('YYYY-MM-DD')}
                  />
                </Col>
                <Col xs={12} sm={6}>
                  <Statistic
                    title="超期天数"
                    value={result.data.daysOverdue || 0}
                    suffix="天"
                    valueStyle={{ color: isOverdue ? '#cf1322' : '#3b4b6b' }}
                  />
                </Col>
                <Col xs={12} sm={6}>
                  <Statistic
                    title="罚款金额"
                    value={result.data.fineAmount || 0}
                    prefix="¥"
                    precision={2}
                    valueStyle={{ color: hasFine ? '#cf1322' : '#3b4b6b' }}
                  />
                </Col>
              </Row>

              {isOverdue && (
                <Alert
                  type="warning"
                  message={`该图书已超期 ${result.data.daysOverdue} 天`}
                  showIcon
                  style={{ marginTop: 24 }}
                />
              )}

              {hasFine && (
                <>
                  <Alert
                    type="error"
                    message={`需缴纳罚款 ¥${result.data.fineAmount.toFixed(2)}`}
                    description="请缴清罚款以恢复正常借阅权限"
                    showIcon
                    style={{ marginTop: 16 }}
                    action={
                      <Button size="small" type="primary" danger onClick={() => setPayFineModal(true)}>
                        立即缴纳
                      </Button>
                    }
                  />

                  <Modal
                    title="缴纳罚款"
                    open={payFineModal}
                    onOk={handlePayFine}
                    onCancel={() => setPayFineModal(false)}
                    okText="确认支付"
                    cancelText="取消"
                  >
                    <Paragraph>
                      您需要缴纳的罚款金额为：<Text strong style={{ fontSize: 24, color: '#cf1322' }}>¥{result.data.fineAmount.toFixed(2)}</Text>
                    </Paragraph>
                    <Paragraph type="secondary">
                      这是一个模拟支付，确认支付后将标记为已缴纳。
                    </Paragraph>
                  </Modal>
                </>
              )}

              {!isOverdue && !hasFine && (
                <Alert
                  type="success"
                  message="图书完好归还，无超期无罚款"
                  showIcon
                  style={{ marginTop: 24 }}
                />
              )}
            </>
          ) : (
            <Result
              status="error"
              title="还书失败"
              subTitle={result.message}
              extra={
                <Button icon={<ReloadOutlined />} onClick={() => {
                  inputRef.current?.focus();
                  setError(null);
                  setResult(null);
                }}>
                  重新扫描
                </Button>
              }
            />
          )}
        </Card>
      )}

      {/* 待还书列表 */}
      <Card
        style={{ marginTop: 24 }}
        title="我的待还图书"
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchMyBorrows} loading={borrowsLoading}>
            刷新
          </Button>
        }
      >
        <Tabs
          activeKey={filterType}
          onChange={setFilterType}
          items={tabItems}
        />
      </Card>

      {/* 提示信息 */}
      <Card style={{ marginTop: 24 }} size="small">
        <Title level={5}><WarningOutlined /> 操作提示</Title>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>将图书条形码对准扫描枪，或手动输入条形码</li>
          <li>按 Enter 键或点击"确认还书"按钮完成操作</li>
          <li>也可直接在下方列表中点击"还书"按钮</li>
          <li>如有超期，将自动计算并生成罚款记录</li>
          <li>请缴清罚款以恢复正常借阅权限</li>
        </ul>
      </Card>
    </div>
  );
}
