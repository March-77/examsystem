import React, { useEffect, useState } from 'react';
import {
  Modal,
  Select,
  Form,
  Input,
  Radio,
  Checkbox,
  Row,
  Col,
  message,
} from 'antd';
import axios from 'axios';

type QuestionEditModalProps = {
  open: boolean;
  onClose: () => void;
  questionData: any | null;
  onSuccess?: () => void;
};

const QuestionEditModal: React.FC<QuestionEditModalProps> = ({
  open,
  onClose,
  questionData,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [questionType, setQuestionType] = useState<string>('单选题');
  const [answer, setAnswer] = useState<string>('');

  const isProgramming = questionType === '编程题';
  const isMultiple = questionType === '多选题';

  useEffect(() => {
    if (questionData) {
      setQuestionType(questionData.type);
      setAnswer(questionData.answer || '');
      form.setFieldsValue({
        title: questionData.title,
        content: questionData.content,
        language: questionData.language,
        optionA: questionData.optionA,
        optionB: questionData.optionB,
        optionC: questionData.optionC,
        optionD: questionData.optionD,
      });
    }
  }, [questionData, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        id: questionData.id,
        title: values.title,
        content: values.content || '',
        type: questionType,
        optionA: isProgramming ? '' : values.optionA,
        optionB: isProgramming ? '' : values.optionB,
        optionC: isProgramming ? '' : values.optionC,
        optionD: isProgramming ? '' : values.optionD,
        answer: isProgramming ? '' : answer,
        language: values.language,
        creator: '张哲瑞',
      };

      await axios.put(`/api/questions/${questionData.id}`, payload);
      message.success('题目更新成功');
      form.resetFields();
      setAnswer('');
      setQuestionType('单选题');
      onClose();
      onSuccess?.();
    } catch (err) {
      console.error('更新题目失败', err);
      message.error('题目更新失败');
    }
  };

  return (
    <Modal
      title="编辑题目"
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      width={800}
      okText="保存"
      cancelText="取消"
    >
      <Form layout="vertical" form={form}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="题型" required>
              <Select
                value={questionType}
                onChange={(val) => {
                  setQuestionType(val);
                  setAnswer('');
                }}
              >
                <Select.Option value="单选题">单选题</Select.Option>
                <Select.Option value="多选题">多选题</Select.Option>
                <Select.Option value="编程题">编程题</Select.Option>
              </Select>
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="语言"
              name="language"
              rules={[{ required: true, message: '请选择语言' }]}
            >
              <Select placeholder="请选择语言">
                <Select.Option value="Go">Go</Select.Option>
                <Select.Option value="Java">Java</Select.Option>
                <Select.Option value="Python">Python</Select.Option>
                <Select.Option value="C++">C++</Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="标题" name="title" rules={[{ required: true }]}>
          <Input placeholder="请输入标题" />
        </Form.Item>

        <Form.Item label="内容" name="content">
          <Input.TextArea rows={4} showCount maxLength={1000} placeholder="请输入题目内容" />
        </Form.Item>

        {!isProgramming && (
          <>
            <Form.Item label="A" name="optionA" rules={[{ required: true }]}>
              <Input placeholder="请输入选项内容" />
            </Form.Item>
            <Form.Item label="B" name="optionB" rules={[{ required: true }]}>
              <Input placeholder="请输入选项内容" />
            </Form.Item>
            <Form.Item label="C" name="optionC" rules={[{ required: true }]}>
              <Input placeholder="请输入选项内容" />
            </Form.Item>
            <Form.Item label="D" name="optionD" rules={[{ required: true }]}>
              <Input placeholder="请输入选项内容" />
            </Form.Item>

            <Form.Item label="答案" required>
              {isMultiple ? (
                <Checkbox.Group
                  options={['A', 'B', 'C', 'D']}
                  value={answer.split('')}
                  onChange={(vals) => setAnswer(vals.join(''))}
                />
              ) : (
                <Radio.Group value={answer} onChange={(e) => setAnswer(e.target.value)}>
                  <Radio value="A">A</Radio>
                  <Radio value="B">B</Radio>
                  <Radio value="C">C</Radio>
                  <Radio value="D">D</Radio>
                </Radio.Group>
              )}
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default QuestionEditModal;
