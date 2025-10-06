"use client";

import { useState, useEffect, useRef } from "react";
import { Message } from "@/lib/types";
import { ChatInput } from "./chat-input";
import { ChatMessage } from "./chat-message";
import { collection, query, orderBy, limit, startAfter, getDocs, doc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/db";
import { Heart, Sparkles } from "lucide-react";

interface ChatContainerProps {
  userId: string;
}

export function ChatContainer({ userId }: ChatContainerProps) {
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // メッセージの取得
  useEffect(() => {
    const fetchMessages = async () => {
      const messagesQuery = query(
        collection(db, "messages"),
        orderBy("createdAt", "desc"),
        limit(20)
      );

      const snapshot = await getDocs(messagesQuery);
      const fetchedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(fetchedMessages);
    };

    fetchMessages();
  }, []);

  // リアルタイム更新の設定
  useEffect(() => {
    const messagesQuery = query(
      collection(db, "messages"),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const message = { id: change.doc.id, ...change.doc.data() } as Message;
          setMessages(prev => [message, ...prev]);
          // メッセージの既読状態を更新
          if (message.senderId !== userId && !message.isRead) {
            updateMessageReadStatus(message.id);
          }
        }
      });
    });

    return () => unsubscribe();
  }, [userId]);

  // メッセージの既読状態を更新
  const updateMessageReadStatus = async (messageId: string) => {
    try {
      const messageRef = doc(db, "messages", messageId);
      await updateDoc(messageRef, {
        isRead: true
      });
    } catch (error) {
      console.error("Error updating message read status:", error);
    }
  };

  // スクロール位置の管理
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] couple-card rounded-2xl overflow-hidden">
      {/* チャットヘッダー */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">愛する人とのチャット</h3>
              <p className="text-sm text-white/80">ふたりだけの秘密の会話</p>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-yellow-300" />
        </div>
      </div>

      {/* メッセージ一覧 */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-pink-50/50 to-rose-50/50 dark:from-pink-950/10 dark:to-rose-950/10">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-12 h-12 text-pink-300 mx-auto mb-4 heartbeat" />
            <p className="text-gray-500 dark:text-gray-400">
              最初のメッセージを送って、会話を始めましょう 💕
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isOwnMessage={message.senderId === userId}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* タイピング表示 */}
      {isTyping && (
        <div className="px-6 py-3 bg-pink-50 dark:bg-pink-950/20 border-t border-pink-100 dark:border-pink-900/30">
          <div className="flex items-center space-x-2 text-sm text-pink-600 dark:text-pink-400">
            <div className="flex space-x-1">
              <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span>相手が入力中...</span>
          </div>
        </div>
      )}

      {/* メッセージ入力 */}
      <div className="border-t border-pink-100 dark:border-pink-900/30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <ChatInput
          userId={userId}
          onTypingStart={() => setIsTyping(true)}
          onTypingEnd={() => setIsTyping(false)}
        />
      </div>
    </div>
  );
} 