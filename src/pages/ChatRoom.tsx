import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useMessagesStore, useSettingsStore, useContactsStore } from '@/stores';
import { streamChatCompletion } from '@/utils/api';
import type { ChatMessage } from '@/types';

export default function ChatRoom() {
  const { contactId } = useParams<{ contactId: string }>();
  const navigate = useNavigate();
  const { messages, loading, loadMessages, addMessage } = useMessagesStore();
  const { settings } = useSettingsStore();
  const { contacts } = useContactsStore();

  const [inputText, setInputText] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const contact = contacts.find((c) => c.id === contactId);

  useEffect(() => {
    if (contactId) {
      loadMessages(contactId);
    }
  }, [contactId, loadMessages]);

  useEffect(() => {
    // 滚动到底部
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const handleSend = async () => {
    if (!inputText.trim() || isStreaming || !settings || !contact) return;

    const userMessage = inputText.trim();
    setInputText('');
    setError(null);

    // 保存用户消息
    await addMessage({
      contactId: contactId!,
      role: 'user',
      content: userMessage,
    });

    setIsStreaming(true);
    setStreamingContent('');

    // 准备聊天历史
    const chatHistory: ChatMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    chatHistory.push({ role: 'user', content: userMessage });

    try {
      // 流式调用API
      const fullResponse = await streamChatCompletion(
        settings,
        contact.systemPrompt,
        chatHistory,
        (chunk) => {
          setStreamingContent((prev) => prev + chunk);
        }
      );

      // 保存AI回复
      await addMessage({
        contactId: contactId!,
        role: 'assistant',
        content: fullResponse,
      });

      setStreamingContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送失败');
      setStreamingContent('');
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!contact) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-400">联系人不存在</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center sticky top-0 z-10">
        <button
          onClick={() => navigate('/')}
          className="p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div className="flex items-center ml-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
            style={{ backgroundColor: contact.avatarColor }}
          >
            {contact.name.charAt(0)}
          </div>
          <h1 className="ml-3 text-lg font-semibold text-gray-900">
            {contact.name}
          </h1>
        </div>
      </header>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-pulse text-gray-400">加载中...</div>
          </div>
        ) : (
          <>
            {messages.length === 0 && !streamingContent && (
              <div className="text-center text-gray-400 text-sm mt-8">
                开始和 {contact.name} 聊天吧
              </div>
            )}

            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* 流式消息 */}
            {streamingContent && (
              <div className="flex justify-start mb-4 animate-fade-in">
                <div className="max-w-[70%] bg-white rounded-lg px-4 py-2 shadow-sm">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">
                    {streamingContent}
                  </p>
                </div>
              </div>
            )}

            {/* 错误提示 */}
            {error && (
              <div className="text-center text-red-500 text-sm mb-4">
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* 输入区域 */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 sticky bottom-0">
        <div className="flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入消息..."
            disabled={isStreaming}
            className="flex-1 px-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isStreaming}
            className="w-10 h-10 bg-[#07C160] rounded-full flex items-center justify-center hover:bg-[#06AD56] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: {
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
  };
}

function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] ${
          isUser
            ? 'bg-[#07C160] text-white rounded-lg px-4 py-2'
            : 'bg-white rounded-lg px-4 py-2 shadow-sm'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        <p
          className={`text-xs mt-1 ${
            isUser ? 'text-white/70' : 'text-gray-400'
          }`}
        >
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
}