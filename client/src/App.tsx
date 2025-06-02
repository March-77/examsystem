import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  BookOutlined,
  DatabaseOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
} from '@ant-design/icons';
import StudyNotes from './pages/StudyNotes';
import QuestionBank from './pages/QuestionBank';
import QuestionGenerator from './pages/QuestionGenerator';
import logo from './assets/logo.svg';

const { Header, Sider, Content } = Layout;

const Sidebar: React.FC<{ collapsed: boolean; toggle: () => void }> = ({ collapsed, toggle }) => {
  const location = useLocation();
  const selectedKey = location.pathname;

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={240}
      style={{
        background: '#001529',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          theme="dark"
          style={{
            borderRight: 0,
            fontSize: '16px',
            lineHeight: '56px',
          }}
        >
          <Menu.Item
            key="/study-notes"
            style={{
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Link
              to="/study-notes"
              style={{
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                gap: '8px',
                color: 'white',
              }}
            >
              <BookOutlined style={{ fontSize: '16px' }} />
              {!collapsed && '学习心得'}
            </Link>
          </Menu.Item>

          <Menu.Item
            key="/question-bank"
            style={{
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Link
              to="/question-bank"
              style={{
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                gap: '8px',
                color: 'white',
              }}
            >
              <DatabaseOutlined style={{ fontSize: '16px' }} />
              {!collapsed && '题库管理'}
            </Link>
          </Menu.Item>
        </Menu>
      </div>

      {/* 底部按钮 */}
      <div
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: 'white',
          borderTop: '1px solid #ffffff33',
        }}
        onClick={toggle}
      >
        {collapsed ? (
          <MenuUnfoldOutlined style={{ fontSize: '20px' }} />
        ) : (
          <MenuFoldOutlined style={{ fontSize: '20px' }} />
        )}
      </div>
    </Sider>
  );
};

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const toggleSidebar = () => setCollapsed(!collapsed);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: '#001529',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          height: '80px',
        }}
      >
        <img
          src={logo}
          alt="Logo"
          style={{
            width: 200,
            marginRight: 12,
            objectFit: 'contain',
          }}
        />
        <div style={{ width: 24 }} />
        <div
          style={{
            color: 'white',
            fontSize: 24,
            whiteSpace: 'nowrap',
          }}
        >
          武汉理工大学 张哲瑞 大作业
        </div>
      </Header>

      <Layout>
        <Sidebar collapsed={collapsed} toggle={toggleSidebar} />
        <Layout style={{ padding: '24px' }}>
          <Content style={{ background: '#fff', padding: 24, minHeight: 280 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/study-notes" />} />
              <Route path="/study-notes" element={<StudyNotes />} />
              <Route path="/question-bank" element={<QuestionBank />} />
              <Route path="/ai-question-generator" element={<QuestionGenerator />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default App;
