import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useContactsStore } from '@/stores';

const AVATAR_COLORS = [
  '#07C160', // 微信绿
  '#10AEFF', // 蓝色
  '#FA9D3B', // 橙色
  '#E75A48', // 红色
  '#6467EF', // 紫色
  '#F2B500', // 黄色
  '#576B95', // 深蓝
  '#FF6B6B', // 粉红
];

const PRESET_PROMPTS = [
  {
    name: '助手',
    prompt: '你是一个友好、乐于助人的助手。你会尽力回答用户的问题并提供有用的建议。',
  },
  {
    name: '翻译助手',
    prompt: '你是一个专业的翻译助手。你能够准确地将中文翻译成英文，或将英文翻译成中文。翻译时要保持原文的语气和风格。',
  },
  {
    name: '程序员',
    prompt: '你是一个经验丰富的程序员。你擅长多种编程语言，能够帮助用户解决编程问题、优化代码、解释技术概念。',
  },
  {
    name: '心理咨询师',
    prompt: '你是一位温柔、专业的心理咨询师。你善于倾听，能够给予用户情感支持和建议，帮助他们缓解压力和焦虑。',
  },
];

export default function NewContact() {
  const navigate = useNavigate();
  const { addContact } = useContactsStore();

  const [name, setName] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('请输入联系人名称');
      return;
    }

    if (!systemPrompt.trim()) {
      alert('请输入系统提示词');
      return;
    }

    setSaving(true);
    try {
      const contact = await addContact({
        name: name.trim(),
        avatarColor,
        systemPrompt: systemPrompt.trim(),
      });
      navigate(`/chat/${contact.id}`);
    } catch (error) {
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handlePresetSelect = (preset: typeof PRESET_PROMPTS[0]) => {
    setName(preset.name);
    setSystemPrompt(preset.prompt);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <button
          onClick={() => navigate('/')}
          className="p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">新建联系人</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <Save className="w-5 h-5 text-[#07C160]" />
        </button>
      </header>

      {/* 表单区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* 头像预览 */}
        <div className="flex justify-center mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-medium text-2xl"
            style={{ backgroundColor: avatarColor }}
          >
            {name.charAt(0) || '?'}
          </div>
        </div>

        {/* 头像颜色选择 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            头像颜色
          </label>
          <div className="flex gap-2">
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setAvatarColor(color)}
                className={`w-10 h-10 rounded-full transition-transform ${
                  avatarColor === color ? 'scale-110 ring-2 ring-offset-2 ring-gray-400' : ''
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* 名称输入 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            名称
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="输入联系人名称"
          />
        </div>

        {/* 预设模板 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            预设模板
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_PROMPTS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handlePresetSelect(preset)}
                className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* 系统提示词 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            系统提示词 (Prompt)
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={6}
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            placeholder="输入角色的系统提示词，定义角色的性格、行为方式等..."
          />
          <p className="text-xs text-gray-500 mt-1">
            系统提示词会作为角色的初始设定，影响角色的回复风格和内容
          </p>
        </div>
      </div>

      {/* 底部保存按钮 */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 sticky bottom-0">
        <button
          onClick={handleSave}
          disabled={saving || !name.trim() || !systemPrompt.trim()}
          className="w-full py-3 bg-[#07C160] text-white rounded-lg hover:bg-[#06AD56] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {saving ? '保存中...' : '保存'}
        </button>
      </div>
    </div>
  );
}