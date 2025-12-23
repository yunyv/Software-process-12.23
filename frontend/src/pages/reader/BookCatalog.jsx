import React, { useEffect, useState } from 'react';
import { Card, Input, Select, Table, Tag, Typography, Space, Spin, Button, message, Modal, Radio } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { booksApi } from '../../api/books';
import { borrowsApi } from '../../api/borrows';
import { useAuth } from '../../contexts/AuthContext';

const { Option } = Select;
const { Title, Text } = Typography;

export default function BookCatalog() {
  const { user } = useAuth();
  const [books, setBooks] = useState({ books: [], total: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // 借阅相关状态
  const [borrowModal, setBorrowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [copies, setCopies] = useState([]);
  const [copyLoading, setCopyLoading] = useState(false);
  const [selectedCopyId, setSelectedCopyId] = useState(null);
  const [borrowing, setBorrowing] = useState(false);

  const fetchBooks = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await booksApi.search({
        q: searchText,
        category: selectedCategory || undefined,
        page,
        pageSize,
      });
      setBooks(res.data.data);
    } catch (error) {
      message.error('获取图书列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await booksApi.getCategories();
      setCategories(res.data.data);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchBooks();
  }, []);

  const handleSearch = () => {
    fetchBooks(1);
  };

  // 打开借阅弹窗
  const openBorrowModal = async (book) => {
    setSelectedBook(book);
    setBorrowModal(true);
    setSelectedCopyId(null);
    setCopies([]);
    setCopyLoading(true);

    try {
      const res = await booksApi.getCopies(book.id, 'AVAILABLE');
      setCopies(res.data.data);
    } catch (error) {
      message.error('获取图书副本失败');
    } finally {
      setCopyLoading(false);
    }
  };

  // 执行借阅
  const handleBorrow = async () => {
    if (!selectedCopyId) {
      message.warning('请选择要借阅的副本');
      return;
    }

    setBorrowing(true);
    try {
      await borrowsApi.borrow({
        readerId: user.id,
        bookCopyId: selectedCopyId,
      });
      message.success('借书成功');
      setBorrowModal(false);
      fetchBooks();
    } catch (error) {
      message.error(error.response?.data?.message || '借书失败');
    } finally {
      setBorrowing(false);
    }
  };

  const columns = [
    {
      title: 'ISBN',
      dataIndex: 'isbn',
      key: 'isbn',
      width: 140,
    },
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 120,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (cat) => <Tag>{cat}</Tag>,
    },
    {
      title: '可借',
      key: 'available',
      width: 80,
      render: (_, record) => {
        const available = record.copies?.filter((c) => c.status === 'AVAILABLE').length || 0;
        return (
          <Tag color={available > 0 ? 'green' : 'red'}>
            {available}/{record.copies?.length || 0}
          </Tag>
        );
      },
    },
    {
      title: '出版社',
      dataIndex: 'publisher',
      key: 'publisher',
      width: 150,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => {
        const available = record.copies?.filter((c) => c.status === 'AVAILABLE').length || 0;
        return (
          <Button
            type="link"
            size="small"
            disabled={available === 0}
            onClick={() => openBorrowModal(record)}
          >
            借阅
          </Button>
        );
      },
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <Title level={4}>图书检索</Title>
        <Text type="secondary">浏览和搜索馆藏图书</Text>
      </div>

      <Card>
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="书名/作者/ISBN"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 240 }}
            prefix={<SearchOutlined />}
          />
          <Select
            placeholder="分类"
            allowClear
            value={selectedCategory || undefined}
            onChange={setSelectedCategory}
            style={{ width: 140 }}
          >
            {categories.map((cat) => (
              <Option key={cat} value={cat}>{cat}</Option>
            ))}
          </Select>
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
            搜索
          </Button>
        </Space>

        <Table
          dataSource={books.books}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: books.page,
            pageSize: books.pageSize,
            total: books.total,
            onChange: fetchBooks,
            showTotal: (total) => `共 ${total} 本`,
          }}
          size="small"
        />
      </Card>

      {/* 借阅弹窗 */}
      <Modal
        title={`借阅 - ${selectedBook?.title}`}
        open={borrowModal}
        onCancel={() => setBorrowModal(false)}
        footer={null}
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>作者：</Text>{selectedBook?.author}<br />
          <Text strong>ISBN：</Text>{selectedBook?.isbn}
        </div>

        {copyLoading ? (
          <Spin tip="加载副本中..." />
        ) : copies.length === 0 ? (
          <Text type="danger">暂无可借副本</Text>
        ) : (
          <>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>请选择要借阅的副本：</Text>
            <Radio.Group
              value={selectedCopyId}
              onChange={(e) => setSelectedCopyId(e.target.value)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                {copies.map((copy) => (
                  <Radio.Button
                    key={copy.id}
                    value={copy.id}
                    style={{ width: '100%', textAlign: 'left', borderRadius: 4, marginBottom: 4 }}
                  >
                    <Space>
                      <span>条码：{copy.barcode}</span>
                      {copy.location && <Tag color="blue">{copy.location.name}</Tag>}
                    </Space>
                  </Radio.Button>
                ))}
              </Space>
            </Radio.Group>
          </>
        )}

        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Space>
            <Button onClick={() => setBorrowModal(false)}>取消</Button>
            <Button
              type="primary"
              onClick={handleBorrow}
              loading={borrowing}
              disabled={!selectedCopyId || copies.length === 0}
            >
              确认借阅
            </Button>
          </Space>
        </div>
      </Modal>
    </div>
  );
}
