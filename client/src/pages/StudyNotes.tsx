import React, { useEffect, useState } from 'react';
import { Card, Typography, Spin } from 'antd';
import ReactMarkdown from 'react-markdown';

const { Title } = Typography;

const StudyNotes: React.FC = () => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('README.md')
      .then((res) => res.text())
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch((err) => {
        setContent('加载失败：' + err.message);
        setLoading(false);
      });
  }, []);

return (
  <Card>
    <Title level={4}>学习心得</Title>
    {loading ? (
      <Spin />
    ) : (
      <div style={{ fontSize: '18px', lineHeight: '1.75' }}>
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    )}
  </Card>
);

};

export default StudyNotes;
