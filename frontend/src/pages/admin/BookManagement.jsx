import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, InputNumber, Typography, Row, Col,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { booksApi } from '../../api/books';

const { Option } = Select;
const { Text } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  { value: '计算机', label: '计算机' },
  { value: '文学', label: '文学' },
  { value: '历史', label: '历史' },
  { value: '科学', label: '科学' },
  { value: '艺术', label: '艺术' },
];

export default function BookManagement() {
  const [books, setBooks] = useState({ books: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [searchType, setSearchType] = useState('title');
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(undefined);
  const [form] = Form.useForm();

  const fetchBooks = async (page = 1, pageSize = 10, params = {}) => {
    setLoading(true);
    try {
      const res = await booksApi.list({ page, pageSize, ...params });
      setBooks(res.data.data);
    } catch (error) {
      message.error('获取图书列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const params = {};
    if (searchType === 'category') {
      params.category = categoryFilter;
    } else {
      params.search = searchText;
      params.searchType = searchType;
    }
    fetchBooks(1, 10, params);
  };

  const handleReset = () => {
    setSearchText('');
    setSearchType('title');
    setCategoryFilter(undefined);
    fetchBooks(1, 10, {});
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleAdd = () => {
    setEditingBook(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingBook(record);
    form.setFieldsValue({
      ...record,
      copyCount: record.copies?.length || 0,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await booksApi.delete(id);
      message.success('删除成功');
      fetchBooks();
    } catch (error) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingBook) {
        await booksApi.update(editingBook.id, values);
        message.success('更新成功');
      } else {
        await booksApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchBooks();
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    { title: 'ISBN', dataIndex: 'isbn', key: 'isbn', width: 140 },
    { title: '书名', dataIndex: 'title', key: 'title', width: 200, ellipsis: true },
    { title: '作者', dataIndex: 'author', key: 'author', width: 100 },
    { title: '出版社', dataIndex: 'publisher', key: 'publisher', width: 140 },
    { title: '出版年份', dataIndex: 'publishYear', key: 'publishYear', width: 90 },
    { title: '分类', dataIndex: 'category', key: 'category', width: 80 },
    {
      title: '副本数',
      key: 'copies',
      width: 70,
      render: (_, record) => record.copies?.length || 0,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除此图书？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>图书管理</h2>
            <Text type="secondary">管理图书馆馆藏图书信息</Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加图书
          </Button>
        </div>
      </div>

      <Card>
        <div className="search-bar" style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col>
              <Select value={searchType} onChange={(val) => {
                setSearchType(val);
                setSearchText('');
              }} style={{ width: 120 }}>
                <Option value="isbn">书号</Option>
                <Option value="title">书名</Option>
                <Option value="author">作者</Option>
                <Option value="category">类别</Option>
              </Select>
            </Col>
            <Col>
              {searchType === 'category' ? (
                <Select
                  placeholder="请选择类别"
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  style={{ width: 150 }}
                  allowClear
                >
                  {CATEGORIES.map((cat) => (
                    <Option key={cat.value} value={cat.value}>{cat.label}</Option>
                  ))}
                </Select>
              ) : (
                <Input
                  placeholder={searchType === 'isbn' ? "输入ISBN" : searchType === 'title' ? "输入书名" : "输入作者"}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onPressEnter={handleSearch}
                  style={{ width: 200 }}
                />
              )}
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
          dataSource={books.books}
          columns={columns}
          rowKey="id"
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{
            current: books.page,
            pageSize: books.pageSize,
            total: books.total,
            onChange: fetchBooks,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingBook ? '编辑图书' : '添加图书'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="isbn" label="ISBN" rules={[{ required: true }]}>
            <Input placeholder="978-7-111-xxxxx-x" />
          </Form.Item>
          <Form.Item name="title" label="书名" rules={[{ required: true }]}>
            <Input placeholder="请输入书名" />
          </Form.Item>
          <Form.Item name="author" label="作者" rules={[{ required: true }]}>
            <Input placeholder="请输入作者" />
          </Form.Item>
          <Form.Item name="publisher" label="出版社" rules={[{ required: true }]}>
            <Input placeholder="请输入出版社" />
          </Form.Item>
          <Form.Item name="publishYear" label="出版年份" rules={[{ required: true }]}>
            <InputNumber min={1900} max={2100} style={{ width: '100%' }} placeholder="请输入出版年份" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select placeholder="请选择分类">
              <Option value="计算机">计算机</Option>
              <Option value="文学">文学</Option>
              <Option value="历史">历史</Option>
              <Option value="科学">科学</Option>
              <Option value="艺术">艺术</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="图书简介" />
          </Form.Item>
          <Form.Item name="copyCount" label="副本数" initialValue={1}>
            <InputNumber min={1} max={99} style={{ width: '100%' }} placeholder="请输入副本数量" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingBook ? '更新' : '创建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
