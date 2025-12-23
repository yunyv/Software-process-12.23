import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Typography, Spin, DatePicker, Input, Button, Space, Tag } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { statsApi } from '../../api/stats';
import { booksApi } from '../../api/books';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const COLORS = ['#3b4b6b', '#4a7c59', '#d4a574', '#c45c5c', '#5c8dbf'];

const styles = {
  statisticItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    minHeight: 100,
  },
  statisticMain: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  statisticValue: {
    fontSize: 32,
    fontWeight: 600,
    color: '#3b4b6b',
    lineHeight: 1,
  },
  statisticLabel: {
    marginTop: 8,
    color: '#8c8c8c',
    fontSize: 14,
  },
  statisticSub: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    padding: '4px 12px',
    background: '#f5f5f5',
    borderRadius: 16,
  },
  statisticSubText: {
    color: '#8c8c8c',
    fontSize: 13,
  },
  statisticSubValue: {
    fontSize: 16,
    fontWeight: 500,
    color: '#3b4b6b',
  },
};

export default function Statistics() {
  const [overview, setOverview] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [dateData, setDateData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookStats, setBookStats] = useState(null);
  const [bookSearchText, setBookSearchText] = useState('');
  const [bookSearchResults, setBookSearchResults] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [overviewRes, categoryRes, dateRes] = await Promise.all([
        statsApi.overview(),
        statsApi.categoryStats(),
        statsApi.dateStats(30),
      ]);
      setOverview(overviewRes.data.data);
      setCategoryData(categoryRes.data.data);
      setDateData(dateRes.data.data);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSearch = async (value) => {
    if (!value) {
      setBookSearchResults([]);
      return;
    }
    try {
      const res = await booksApi.list({ page: 1, pageSize: 5, search: value });
      setBookSearchResults(res.data.data.books || []);
    } catch (error) {
      console.error('搜索图书失败:', error);
    }
  };

  const handleSelectBook = async (book) => {
    setSelectedBook(book);
    try {
      const res = await statsApi.bookStats(book.id);
      setBookStats(res.data.data);
    } catch (error) {
      console.error('获取图书统计失败:', error);
    }
  };

  const handleClearBook = () => {
    setSelectedBook(null);
    setBookStats(null);
    setBookSearchText('');
    setBookSearchResults([]);
  };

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
        <Title level={4}>统计报表</Title>
        <Text type="secondary">借阅数据统计与分析</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={styles.statisticItem}>
              <div style={styles.statisticMain}>
                <span style={styles.statisticValue}>{overview?.totalBooks || 0}</span>
                <span style={styles.statisticLabel}>图书总数</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={styles.statisticItem}>
              <div style={styles.statisticMain}>
                <span style={styles.statisticValue}>{overview?.totalCopies || 0}</span>
                <span style={styles.statisticLabel}>图书副本</span>
              </div>
              <div style={styles.statisticSub}>
                <span style={styles.statisticSubText}>可用</span>
                <span style={styles.statisticSubValue}>{overview?.availableCopies || 0}</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={styles.statisticItem}>
              <div style={styles.statisticMain}>
                <span style={styles.statisticValue}>{overview?.totalReaders || 0}</span>
                <span style={styles.statisticLabel}>读者总数</span>
              </div>
              <div style={styles.statisticSub}>
                <span style={styles.statisticSubText}>活跃</span>
                <span style={styles.statisticSubValue}>{overview?.activeReaders || 0}</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={styles.statisticItem}>
              <div style={styles.statisticMain}>
                <span style={{ ...styles.statisticValue, color: '#4a7c59' }}>{overview?.totalBorrowsToday || 0}</span>
                <span style={styles.statisticLabel}>今日借阅</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="借阅趋势（近30天）">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dateData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => dayjs(date).format('MM-DD')}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(date) => dayjs(date).format('YYYY-MM-DD')}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#3b4b6b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="分类分布">
            <ResponsiveContainer width="100%" height={300}>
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
          </Card>
        </Col>
      </Row>

      {/* 按图书统计 */}
      <Card style={{ marginTop: 16 }} title="按图书查询统计">
        <Space style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="输入书名或作者搜索"
            value={bookSearchText}
            onChange={(e) => setBookSearchText(e.target.value)}
            onSearch={handleBookSearch}
            style={{ width: 250 }}
            allowClear
          />
          {selectedBook && (
            <Button onClick={handleClearBook}>清除</Button>
          )}
        </Space>

        {bookSearchResults.length > 0 && !selectedBook && (
          <Table
            dataSource={bookSearchResults}
            columns={[
              { title: '书名', dataIndex: 'title', key: 'title', ellipsis: true },
              { title: '作者', dataIndex: 'author', key: 'author', width: 100 },
              { title: 'ISBN', dataIndex: 'isbn', key: 'isbn', width: 140 },
              { title: '操作', key: 'action', width: 80, render: (_, record) => (
                <Button type="link" size="small" onClick={() => handleSelectBook(record)}>查看统计</Button>
              )},
            ]}
            rowKey="id"
            size="small"
            pagination={false}
          />
        )}

        {bookStats && selectedBook && (
          <div>
            <Card size="small" style={{ marginBottom: 16, background: '#f5f5f5' }}>
              <Space>
                <Text strong>{selectedBook.title}</Text>
                <Tag>{selectedBook.author}</Tag>
                <Tag color="blue">{selectedBook.isbn}</Tag>
              </Space>
            </Card>

            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic title="总借阅次数" value={bookStats.totalBorrows} />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic title="当前借出" value={bookStats.currentBorrowed} valueStyle={{ color: '#3b4b6b' }} />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic title="已归还" value={bookStats.returned} valueStyle={{ color: '#4a7c59' }} />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic title="可用副本/总副本" value={`${bookStats.availableCopies}/${bookStats.copies}`} />
                </Card>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} lg={14}>
                <Card size="small" title="借阅趋势">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={bookStats.dateStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(date) => dayjs(date).format('MM-DD')}
                      />
                      <YAxis />
                      <Tooltip
                        labelFormatter={(date) => dayjs(date).format('YYYY-MM-DD')}
                      />
                      <Bar dataKey="count" fill="#3b4b6b" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
              <Col xs={24} lg={10}>
                <Card size="small" title="最近借阅记录">
                  <Table
                    dataSource={bookStats.recentBorrows}
                    columns={[
                      { title: '日期', dataIndex: 'borrowDate', key: 'date', width: 100, render: (d) => dayjs(d).format('YYYY-MM-DD') },
                      { title: '读者', dataIndex: ['reader', 'name'], key: 'reader', ellipsis: true },
                      { title: '状态', dataIndex: 'status', key: 'status', width: 70, render: (s) => (
                        <Tag color={s === 'RETURNED' ? 'green' : s === 'OVERDUE' ? 'red' : 'blue'}>
                          {s === 'RETURNED' ? '已还' : s === 'OVERDUE' ? '超期' : '借出'}
                        </Tag>
                      )},
                    ]}
                    rowKey="id"
                    size="small"
                    pagination={false}
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Card>
    </div>
  );
}
