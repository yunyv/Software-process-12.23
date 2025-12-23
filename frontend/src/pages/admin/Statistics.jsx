import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Typography, Spin, DatePicker } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { statsApi } from '../../api/stats';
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
    </div>
  );
}
