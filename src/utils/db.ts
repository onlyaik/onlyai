import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Contact, Message, Settings } from '@/types';

interface WeChatDBSchema extends DBSchema {
  contacts: {
    key: string;
    value: Contact;
    indexes: { 'by-name': string; 'by-created': number };
  };
  messages: {
    key: string;
    value: Message;
    indexes: { 'by-contact': string; 'by-timestamp': number };
  };
  settings: {
    key: string;
    value: Settings;
  };
}

const DB_NAME = 'WeChatSimulatorDB';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<WeChatDBSchema> | null = null;

async function getDB(): Promise<IDBPDatabase<WeChatDBSchema>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<WeChatDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // 创建联系人存储
      const contactStore = db.createObjectStore('contacts', { keyPath: 'id' });
      contactStore.createIndex('by-name', 'name');
      contactStore.createIndex('by-created', 'createdAt');

      // 创建消息存储
      const messageStore = db.createObjectStore('messages', { keyPath: 'id' });
      messageStore.createIndex('by-contact', 'contactId');
      messageStore.createIndex('by-timestamp', 'timestamp');

      // 创建设置存储
      db.createObjectStore('settings', { keyPath: 'id' });
    },
  });

  return dbInstance;
}

// 联系人操作
export async function getAllContacts(): Promise<Contact[]> {
  const db = await getDB();
  return db.getAllFromIndex('contacts', 'by-created');
}

export async function getContact(id: string): Promise<Contact | undefined> {
  const db = await getDB();
  return db.get('contacts', id);
}

export async function addContact(contact: Contact): Promise<void> {
  const db = await getDB();
  await db.put('contacts', contact);
}

export async function updateContact(contact: Contact): Promise<void> {
  const db = await getDB();
  await db.put('contacts', contact);
}

export async function deleteContact(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('contacts', id);
  // 同时删除该联系人的所有消息
  const messages = await db.getAllFromIndex('messages', 'by-contact', id);
  for (const msg of messages) {
    await db.delete('messages', msg.id);
  }
}

// 消息操作
export async function getMessagesByContact(contactId: string): Promise<Message[]> {
  const db = await getDB();
  return db.getAllFromIndex('messages', 'by-contact', contactId);
}

export async function addMessage(message: Message): Promise<void> {
  const db = await getDB();
  await db.put('messages', message);
}

export async function getLatestMessage(contactId: string): Promise<Message | undefined> {
  const db = await getDB();
  const messages = await db.getAllFromIndex('messages', 'by-contact', contactId);
  if (messages.length === 0) return undefined;
  return messages[messages.length - 1];
}

// 设置操作
export async function getSettings(): Promise<Settings | undefined> {
  const db = await getDB();
  return db.get('settings', 'default');
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings);
}

// 生成唯一ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}