# Exam System

基于 Go 与 React 的题库管理和 AI 出题系统。支持题目增删改查、分类浏览、学习笔记，以及通过兼容 OpenAI API 的模型生成练习题。

## 功能

- 题库分页、筛选与详情查看
- 新增、编辑和删除题目
- 选择题与编程题生成
- 按语言、题型和难度组织内容
- Markdown 学习笔记展示
- SQLite 本地数据持久化

## 技术栈

- 后端：Go 1.24、Gin、GORM、SQLite
- 前端：React 19、TypeScript、Ant Design、Vite
- AI：DashScope OpenAI 兼容接口

## 目录结构

```text
examsystem/
├─ backend/          # Gin API、GORM 模型和 SQLite 数据库
└─ client/           # React 前端
```

## 本地启动

### 1. 后端

AI 出题功能需要配置 API Key：

```bash
export DASHSCOPE_API_KEY="your-key"
cd backend
go run .
```

PowerShell：

```powershell
$env:DASHSCOPE_API_KEY="your-key"
Set-Location backend
go run .
```

后端默认监听 `http://localhost:8080`，SQLite 数据库文件位于 `backend/questions.db`。

### 2. 前端

```bash
cd client
npm install
npm run dev
```

Vite 会把 `/api` 请求代理到本地 `8080` 端口。

## API 概览

题目接口统一位于 `/api/questions`：

- 获取题目列表
- 创建、更新和删除题目
- 调用模型生成题目

开发时可从 `backend/router/router.go` 查看当前路由定义。
