## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 Frontend Layer"
        UI[React UI Components]
        State[React State Management]
        Router[React Router]
    end

    subgraph "数据层 Data Layer"
        IndexedDB[(IndexedDB)]
        API[OpenAI API Client]
    end

    subgraph "外部服务 External Services"
        OpenAI[OpenAI Compatible API]
    end

    UI --> State
    State --> IndexedDB
    State --> API
    API --> OpenAI
    Router --> UI
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript + Vite
- **样式方案**: TailwindCSS@3
- **路由管理**: React Router DOM@6
- **数据存储**: IndexedDB (使用idb库封装)
- **API调用**: Fetch API (支持流式响应)
- **初始化工具**: Vite

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 对话列表页，显示所有联系人 |
| `/chat/:contactId` | 聊天对话页，与指定联系人聊天 |
| `/new-contact` | 新建联系人页，创建新角色 |

## 4. API定义

### 4.1 OpenAI API调用格式

```typescript
interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIRequest {
  model: string;
  messages: ChatMessage[];
  stream: boolean;
}

interface OpenAIResponse {
  id: string;
  choices: {
    delta: { content?: string };
    finish_reason: string | null;
  }[];
}
```

### 4.2 API配置

```typescript
interface APIConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}
```

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    CONTACT {
        string id PK "联系人ID"
        string name "联系人名称"
        string avatarColor "头像颜色"
        string systemPrompt "系统提示词"
        datetime createdAt "创建时间"
    }
    MESSAGE {
        string id PK "消息ID"
        string contactId FK "联系人ID"
        string role "角色(user/assistant)"
        string content "消息内容"
        datetime timestamp "时间戳"
    }
    SETTINGS {
        string id PK "设置ID"
        string apiBaseURL "API地址"
        string apiKey "API密钥"
        string model "模型名称"
    }

    CONTACT ||--o{ MESSAGE : "has"
```

### 5.2 IndexedDB Schema

```javascript
// 数据库名: WeChatSimulatorDB
// 版本: 1

// 联系人表
objectStore: 'contacts'
keyPath: 'id'
indexes: ['name', 'createdAt']

// 消息表
objectStore: 'messages'
keyPath: 'id'
indexes: ['contactId', 'timestamp']

// 设置表
objectStore: 'settings'
keyPath: 'id'
```

## 6. 组件架构

```mermaid
graph TD
    App[App] --> Router[BrowserRouter]
    Router --> Layout[Layout]
    Layout --> ContactList[ContactList]
    Layout --> ChatRoom[ChatRoom]
    Layout --> NewContact[NewContact]

    ContactList --> ContactItem[ContactItem]
    ChatRoom --> MessageList[MessageList]
    ChatRoom --> MessageInput[MessageInput]
    ChatRoom --> ChatHeader[ChatHeader]

    NewContact --> ContactForm[ContactForm]
```

## 7. 状态管理

使用React Context + useReducer管理全局状态：

- **ContactsContext**: 管理联系人列表
- **MessagesContext**: 管理消息数据
- **SettingsContext**: 管理API配置

## 8. 关键功能实现

### 8.1 流式响应处理

使用Fetch API的ReadableStream处理SSE流式响应，实时显示AI回复。

### 8.2 IndexedDB操作

使用idb库封装Promise-based的数据库操作，支持：
- 增删改查联系人
- 批量保存消息
- 按时间排序查询消息历史

### 8.3 消息持久化

每次对话后自动保存到IndexedDB，支持离线查看历史记录。