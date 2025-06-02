import React, { useState } from 'react';
import {
  Layout,
  Form,
  Select,
  InputNumber,
  Button,
  Card,
  List,
  Typography,
  message,
  Checkbox,
  Space,
} from 'antd';
import axios from 'axios';

const { Sider, Content } = Layout;
const { Option } = Select;
const { Title, Paragraph } = Typography;

interface Question {
  title: string;
  content: string;
  type: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  answer: string;
  language: string;
}

const QuestionGenerator: React.FC = () => {
  const [form] = Form.useForm();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);

  const handleGenerate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const res = await axios.post('/api/questions/ai-generate', values);
      console.log('后端返回结果:', res.data);

      const rawQuestions = res.data.data;

      const processedQuestions: Question[] = rawQuestions.map((raw: any) => {
        const question: Question = {
          ...raw,
          optionA: raw.optionA || '',
          optionB: raw.optionB || '',
          optionC: raw.optionC || '',
          optionD: raw.optionD || '',
        };
        return question;
      });

      setQuestions(processedQuestions);
      console.log('最终设置的多个问题：', processedQuestions);

    } catch (err: any) {
      if (err.errorFields) {
        message.warning('请填写完整信息');
      } else {
        message.error('生成失败，请稍后重试');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider width={300} style={{ background: '#fff', padding: 24 }}>
        <Title level={4}>生成题目配置</Title>
        <Form
          layout="vertical"
          form={form}
          initialValues={{ type: '单选题', language: 'Go', count: 1 }}
        >
          <Form.Item label="题型" name="type" rules={[{ required: true }]}>
            <Select>
              <Option value="单选题">单选题</Option>
              <Option value="多选题">多选题</Option>
              <Option value="编程题">编程题</Option>
            </Select>
          </Form.Item>

          <Form.Item label="语言" name="language" rules={[{ required: true }]}>
            <Select>
              <Option value="Go">Go</Option>
              <Option value="Python">Python</Option>
              <Option value="JavaScript">JavaScript</Option>
            </Select>
          </Form.Item>

          <Form.Item label="题目数量" name="count" rules={[{ required: true }]}>
            <InputNumber min={1} max={10} style={{ width: '100%' }} />
          </Form.Item>

<Form.Item>
  <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }}>
    <Button
      type="primary"
      onClick={handleGenerate}
      loading={loading}
      style={{ flex: 1 }}
    >
      生成题目
    </Button>
    <Button
      type="default"
      onClick={async () => {
        try {
          const selectedQuestions = selectedIndexes.map((i) => questions[i]);
          for (const q of selectedQuestions) {
            const payload = {
              ...q,
              creator: '张哲瑞',
            };
            await axios.post('/api/questions', payload);
          }
          message.success('题目已成功插入数据库');
          setSelectedIndexes([]);
        } catch (err) {
          console.error('插入题目失败', err);
          message.error('插入失败，请稍后重试');
        }
      }}
      disabled={selectedIndexes.length === 0}
      style={{ flex: 1 }}
    >
      插入选中题目
    </Button>
  </Space>
</Form.Item>

        </Form>
      </Sider>

      <Content style={{ padding: 24, overflowY: 'auto' }}>
        <Title level={3}>生成结果</Title>
        

        <List
          dataSource={questions}
          renderItem={(q, index) => (
            <Card
              key={index}
              style={{ marginBottom: 16 }}
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{`${index + 1}. ${q.title}`}</span>
                  <Checkbox
                    checked={selectedIndexes.includes(index)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSelectedIndexes((prev) =>
                        checked ? [...prev, index] : prev.filter((i) => i !== index)
                      );
                    }}
                  >
                    选中插入
                  </Checkbox>
                </div>
              }
            >
              {q.content && <Paragraph>{q.content}</Paragraph>}
              {q.type !== '编程题' && (
                <List
                  size="small"
                  bordered
                  dataSource={[q.optionA, q.optionB, q.optionC, q.optionD]}
                  renderItem={(opt, idx) => (
                    <List.Item>{`${String.fromCharCode(65 + idx)}. ${opt}`}</List.Item>
                  )}
                />
              )}
              {q.type !== '编程题' && (
                <Paragraph strong style={{ marginTop: 8 }}>
                  答案：{q.answer}
                </Paragraph>
              )}
            </Card>
          )}
        />

      </Content>
    </Layout>
  );
};

export default QuestionGenerator;
