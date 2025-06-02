import React, { useEffect, useState } from 'react';
import {
  Card,
  Typography,
  Button,
  Input,
  Dropdown,
  Menu,
  Space,
  Table,
  Pagination,
  Row,
  Col,
  message,
  Popconfirm,
  Radio,
} from 'antd';
import { DownOutlined } from '@ant-design/icons';
import QuestionModal from '../components/QuestionModal';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import QuestionEditModal from '../components/QuestionEditModal';

const { Title, Text } = Typography;

const QuestionBank: React.FC = () => {
  const navigate = useNavigate();

  const [open, setOpen] = useState<boolean>(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [keyword, setKeyword] = useState<string>('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
const [editModalOpen, setEditModalOpen] = useState(false);
const [editQuestion, setEditQuestion] = useState<any | null>(null);

const fetchQuestions = async (page: number = 1, pageSize: number = 10) => {
  setLoading(true);
  try {
    const res = await axios.get('/api/questions', {
      params: {
        type: typeFilter,
        keyword: keyword,
        page,
        pageSize,
      },
    });
    const result = res.data.data.list.map((q: any) => ({ ...q, key: q.id }));
    setData(result);
    setPagination({
      current: page,
      pageSize,
      total: res.data.data.total,
    });
  } catch (err) {
    console.error('请求出错：', err);
    message.error('获取题目列表失败');
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchQuestions(pagination.current, pagination.pageSize);
  }, [typeFilter, pagination.current]);

  const handleSearch = () => {
    fetchQuestions(1, pagination.pageSize);
  };

  const handleDelete = async (id?: number) => {
    const idsToDelete = id ? [id] : selectedRowKeys;
    try {
      await Promise.all(
        idsToDelete.map((id) => axios.delete(`/api/questions/${id}`))
      );
      message.success('删除成功');
      setSelectedRowKeys([]);
      fetchQuestions(pagination.current, pagination.pageSize);
    } catch {
      message.error('删除失败');
    }
  };

  const handleCreate = ({ key }: { key: string }) => {
    if (key === 'ai') navigate('/ai-question-generator');
    else if (key === 'manual') setOpen(true);
  };

  const columns = [
    {
      title: <Text style={{ fontSize: '16px' }}>题目</Text>,
      dataIndex: 'title',
      render: (text: string) => <Text style={{ fontSize: '16px' }}>{text}</Text>,
    },
    {
      title: <Text style={{ fontSize: '16px' }}>题型</Text>,
      dataIndex: 'type',
      render: (type: string) => <Text style={{ fontSize: '14px' }}>{type}</Text>,
    },
    {
      title: <Text style={{ fontSize: '16px' }}>创建人</Text>,
      dataIndex: 'creator',
      render: (text: string) => <Text style={{ fontSize: '16px' }}>{text}</Text>,
    },
{
  title: <Text style={{ fontSize: '16px' }}>操作</Text>,
  align: 'center',
  render: (_: any, record: any) => (
    <Space>
<Button
  type="link"
  style={{ fontSize: '14px' }}
  onClick={() => {
    setEditQuestion(record);
    setEditModalOpen(true);
  }}
>
  编辑
</Button>

      <Popconfirm
        title="确定要删除这道题吗？"
        onConfirm={() => handleDelete(record.id)}
      >
        <Button type="link" danger style={{ fontSize: '14px' }}>
          删除
        </Button>
      </Popconfirm>
    </Space>
  ),
}

  ];

  const menu = (
<Menu onClick={handleCreate}>
  <Menu.Item key="ai" style={{ textAlign: 'center' }}>
    AI出题
  </Menu.Item>
  <Menu.Item key="manual" style={{ textAlign: 'center' }}>
    自主出题
  </Menu.Item>
</Menu>

  );

  return (
    <Card>
      <Title level={4}>题库管理</Title>

{/* 一行：题型选择 + 搜索框 + 操作按钮 */}
<Row align="middle" wrap={false} style={{ marginBottom: 16 }}>
  <Col style={{ marginRight: 8 }}>
    <Text style={{ fontSize: '16px' }}>题型：</Text>
  </Col>
  <Col style={{ marginRight: 16 }}>
    <Radio.Group
      value={typeFilter}
      onChange={(e) => setTypeFilter(e.target.value)}
      buttonStyle="solid"
    >
      <Radio.Button value="">全部</Radio.Button>
      <Radio.Button value="单选题">单选题</Radio.Button>
      <Radio.Button value="多选题">多选题</Radio.Button>
      <Radio.Button value="编程题">编程题</Radio.Button>
    </Radio.Group>
  </Col>
  <Col flex="auto">
    <Input.Search
      placeholder="请输入试题名称"
      allowClear
      enterButton
      style={{ maxWidth: 300 }}
      value={keyword}
      onChange={(e) => setKeyword(e.target.value)}
      onSearch={handleSearch}
    />
  </Col>
  <Col>
    <Space>
      <Dropdown overlay={menu}>
        <Button type="primary" size="middle">
          出题 <DownOutlined />
        </Button>
      </Dropdown>
      <Popconfirm
        title="确定要删除所选题目吗？"
        onConfirm={() => handleDelete()}
        disabled={selectedRowKeys.length === 0}
      >
        <Button danger disabled={selectedRowKeys.length === 0} size="middle">
          批量删除
        </Button>
      </Popconfirm>
    </Space>
  </Col>
</Row>


      <Table
        rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={false}
      />

<Pagination
  total={pagination.total}
  showSizeChanger
  style={{ marginTop: 16, textAlign: 'right' }}
  current={pagination.current}
  pageSize={pagination.pageSize}
  onChange={(page, pageSize) => fetchQuestions(page, pageSize)}
/>


      <QuestionModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => fetchQuestions(pagination.current, pagination.pageSize)}
      />
      <QuestionEditModal
  open={editModalOpen}
  onClose={() => setEditModalOpen(false)}
  questionData={editQuestion}
  onSuccess={() => fetchQuestions(pagination.current, pagination.pageSize)}
/>

    </Card>
  );
};

export default QuestionBank;
