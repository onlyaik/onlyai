import { create } from 'zustand';
import type { Contact, Message, Settings } from '@/types';
import {
  getAllContacts,
  addContact,
  updateContact,
  deleteContact,
  getMessagesByContact,
  addMessage,
  getSettings,
  saveSettings,
  generateId,
} from '@/utils/db';

interface ContactsState {
  contacts: Contact[];
  loading: boolean;
  loadContacts: () => Promise<void>;
  addContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => Promise<Contact>;
  updateContact: (contact: Contact) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
}

export const useContactsStore = create<ContactsState>((set, get) => ({
  contacts: [],
  loading: false,

  loadContacts: async () => {
    set({ loading: true });
    const contacts = await getAllContacts();
    set({ contacts: contacts.reverse(), loading: false }); // 反转使最新的在最前
  },

  addContact: async (contactData) => {
    const contact: Contact = {
      ...contactData,
      id: generateId(),
      createdAt: Date.now(),
    };
    await addContact(contact);
    const contacts = [...get().contacts, contact];
    set({ contacts });
    return contact;
  },

  updateContact: async (contact) => {
    await updateContact(contact);
    set({
      contacts: get().contacts.map((c) =>
        c.id === contact.id ? contact : c
      ),
    });
  },

  deleteContact: async (id) => {
    await deleteContact(id);
    set({
      contacts: get().contacts.filter((c) => c.id !== id),
    });
  },
}));

interface MessagesState {
  messages: Message[];
  loading: boolean;
  loadMessages: (contactId: string) => Promise<void>;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => Promise<Message>;
  clearMessages: () => void;
}

export const useMessagesStore = create<MessagesState>((set, get) => ({
  messages: [],
  loading: false,

  loadMessages: async (contactId) => {
    set({ loading: true });
    const messages = await getMessagesByContact(contactId);
    set({ messages, loading: false });
  },

  addMessage: async (messageData) => {
    const message: Message = {
      ...messageData,
      id: generateId(),
      timestamp: Date.now(),
    };
    await addMessage(message);
    set({ messages: [...get().messages, message] });
    return message;
  },

  clearMessages: () => {
    set({ messages: [] });
  },
}));

interface SettingsState {
  settings: Settings | null;
  loading: boolean;
  loadSettings: () => Promise<void>;
  saveSettings: (settings: Settings) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  loading: false,

  loadSettings: async () => {
    set({ loading: true });
    const settings = await getSettings();
    set({ settings, loading: false });
  },

  saveSettings: async (settings) => {
    await saveSettings(settings);
    set({ settings });
  },
}));