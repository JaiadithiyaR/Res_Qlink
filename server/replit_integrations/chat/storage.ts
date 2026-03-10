import { db } from "../../db";
// import { conversations, messages } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

// Chat storage is disabled - conversations and messages tables not in schema yet
export interface IChatStorage {
  getConversation(id: number): Promise<any>;
  getAllConversations(): Promise<any[]>;
  createConversation(title: string): Promise<any>;
  deleteConversation(id: number): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<any[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<any>;
}

export const chatStorage: IChatStorage = {
  async getConversation(id: number) {
    return undefined;
  },

  async getAllConversations() {
    return [];
  },

  async createConversation(title: string) {
    return { id: 1, title };
  },

  async deleteConversation(id: number) {
    // noop
  },

  async getMessagesByConversation(conversationId: number) {
    return [];
  },

  async createMessage(conversationId: number, role: string, content: string) {
    return { id: 1, conversationId, role, content };

  },
};

