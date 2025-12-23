import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, Tag, Typography, Row, Col,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { readersApi } from '../../api/readers';

const { Option } = Select;
const { Text } = Typography;

export default function ReaderManagement() {
  const [readers, setReaders] = useState({ readers: [], total: 0, categories: [] });
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingReader, setEditingReader] = useState(null);
  const [searchType, setSearchType] = useState('name');
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const fetchData = async (page = 1, pageSize = 10, search = '') => {
    setLoading(true);
    try {
      const [listRes, catRes] = await Promise.all([
        readersApi.list({ page, pageSize, search }),
        readersApi.getCategories(),
      ]);
      setReaders({
        ...listRes.data.data,
        categories: catRes.data.data,
      });
    } catch (error) {
      message.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchData(1, 10, searchText);
  };

  const handleReset = () => {
    setSearchText('');
    setSearchType('name');
    fetchData(1, 10, '');
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = () => {
    setEditingReader(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingReader(record);
    form.setFieldsValue({
      ...record,
      categoryId: record.category?.id,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await readersApi.delete(id);
      message.success('删除成功');
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingReader) {
        await readersApi.update(editingReader.id, values);
        message.success('更新成功');
      } else {
        await readersApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    { title: '卡号', dataIndex: 'cardNumber', key: 'cardNumber', width: 120 },
    { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180, ellipsis: true },
    {
      title: '类别',
      dataIndex: ['category', 'name'],
      key: 'category',
      width: 80,
      render: (name) => <Tag>{name}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 'ACTIVE' ? 'green' : 'red'}>
          {status === 'ACTIVE' ? '正常' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除此读者？" onConfirm={() => handleDelete(record.id)}>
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
            <h2 style={{ margin: 0 }}>读者管理</h2>
            <Text type="secondary">管理读者借阅卡信息</Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加读者
          </Button>
        </div>
      </div>

      <Card>
        <div className="search-bar" style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col>
              <Select value={searchType} onChange={setSearchType} style={{ width: 120 }}>
                <Option value="name">姓名</Option>
                <Option value="cardNumber">卡号</Option>
                <Option value="email">邮箱</Option>
                <Option value="identityCard">身份证号</Option>
              </Select>
            </Col>
            <Col>
              <Input
                placeholder="请输入搜索内容"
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
          dataSource={readers.readers}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: readers.page,
            pageSize: readers.pageSize,
            total: readers.total,
            onChange: fetchData,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingReader ? '编辑读者' : '添加读者'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {!editingReader && (
            <>
              <Form.Item name="cardNumber" label="借阅卡号" rules={[{ required: true }]}>
                <Input placeholder="请输入借阅卡号" />
              </Form.Item>
              <Form.Item name="password" label="初始密码">
                <Input.Password placeholder="默认123456" />
              </Form.Item>
            </>
          )}
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="categoryId" label="读者类别" rules={[{ required: true }]}>
            <Select placeholder="请选择类别">
              {readers.categories.map((cat) => (
                <Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="phone" label="电话">
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item name="idCard" label="身份证号">
            <Input placeholder="请输入身份证号" />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select>
              <Option value="ACTIVE">正常</Option>
              <Option value="SUSPENDED">禁用</Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingReader ? '更新' : '创建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
