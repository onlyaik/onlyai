import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Settings as SettingsIcon, Trash2 } from 'lucide-react';
import { useContactsStore, useSettingsStore } from '@/stores';
import { getLatestMessage } from '@/utils/db';
import type { Contact, Message, Settings } from '@/types';

export default function ContactList() {
  const navigate = useNavigate();
  const { contacts, loading, loadContacts, deleteContact } = useContactsStore();
  const { settings, loadSettings } = useSettingsStore();
  const [latestMessages, setLatestMessages] = useState<Record<string, Message | undefined>>({});
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadContacts();
    loadSettings();
  }, [loadContacts, loadSettings]);

  useEffect(() => {
    // 加载每个联系人的最新消息
    const loadLatestMessages = async () => {
      const messagesMap: Record<string, Message | undefined> = {};
      for (const contact of contacts) {
        const msg = await getLatestMessage(contact.id);
        messagesMap[contact.id] = msg;
      }
      setLatestMessages(messagesMap);
    };
    if (contacts.length > 0) {
      loadLatestMessages();
    }
  }, [contacts]);

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`确定要删除联系人"${name}"吗？所有聊天记录也将被删除。`)) {
      await deleteContact(id);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }

    const isYesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString() === date.toDateString();
    if (isYesterday) {
      return '昨天';
    }

    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-lg font-semibold text-gray-900">微信</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <SettingsIcon className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={() => navigate('/new-contact')}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Plus className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* 对话列表 */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-pulse text-gray-400">加载中...</div>
          </div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400">
            <p>暂无联系人</p>
            <p className="text-sm mt-1">点击右上角 + 添加新联系人</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {contacts.map((contact) => (
              <li
                key={contact.id}
                className="bg-white hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center px-4 py-3">
                  {/* 头像 */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium text-lg shrink-0"
                    style={{ backgroundColor: contact.avatarColor }}
                    onClick={() => navigate(`/chat/${contact.id}`)}
                  >
                    {contact.name.charAt(0)}
                  </div>

                  {/* 信息区域 */}
                  <div
                    className="flex-1 ml-3 min-w-0 cursor-pointer"
                    onClick={() => navigate(`/chat/${contact.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-medium text-gray-900 truncate">
                        {contact.name}
                      </h3>
                      {latestMessages[contact.id] && (
                        <span className="text-xs text-gray-400 ml-2">
                          {formatTime(latestMessages[contact.id]!.timestamp)}
                        </span>
                      )}
                    </div>
                    {latestMessages[contact.id] && (
                      <p className="text-sm text-gray-500 truncate mt-1">
                        {latestMessages[contact.id]!.role === 'user' ? '你: ' : ''}
                        {latestMessages[contact.id]!.content}
                      </p>
                    )}
                  </div>

                  {/* 删除按钮 */}
                  <button
                    onClick={() => handleDelete(contact.id, contact.name)}
                    className="p-2 rounded-full hover:bg-red-50 transition-colors ml-2"
                  >
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 设置弹窗 */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={async (newSettings) => {
            await useSettingsStore.getState().saveSettings(newSettings);
            setShowSettings(false);
          }}
        />
      )}
    </div>
  );
}

interface SettingsModalProps {
  settings: Settings | null;
  onClose: () => void;
  onSave: (settings: Settings) => Promise<void>;
}

function SettingsModal({ settings, onClose, onSave }: SettingsModalProps) {
  const [apiBaseURL, setApiBaseURL] = useState(settings?.apiBaseURL || 'https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState(settings?.apiKey || '');
  const [model, setModel] = useState(settings?.model || 'gpt-3.5-turbo');

  const handleSave = async () => {
    await onSave({
      id: 'default',
      apiBaseURL,
      apiKey,
      model,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[90%] max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4">API 设置</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API 地址
            </label>
            <input
              type="text"
              value={apiBaseURL}
              onChange={(e) => setApiBaseURL(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="https://api.openai.com/v1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="sk-..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              模型名称
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="gpt-3.5-turbo"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-[#07C160] text-white rounded-md hover:bg-[#06AD56] transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}