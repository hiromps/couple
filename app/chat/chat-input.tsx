"use client";

import { useState, useRef } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/db";
import { ImageIcon, Send, Heart, Smile } from "lucide-react";

interface ChatInputProps {
  userId: string;
  onTypingStart: () => void;
  onTypingEnd: () => void;
}

export function ChatInput({ userId, onTypingStart, onTypingEnd }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  const handleTyping = () => {
    onTypingStart();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      onTypingEnd();
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await addDoc(collection(db, "messages"), {
        senderId: userId,
        content: message,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      setMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // ファイルサイズチェック（5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert("ファイルサイズは5MB以下にしてください");
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `chat-images/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const imageUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "messages"), {
        senderId: userId,
        content: "",
        imageUrl,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <div className="flex items-center gap-3">
        {/* 画像アップロードボタン */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="p-2.5 text-pink-500 hover:text-pink-600 hover:bg-pink-100 dark:hover:bg-pink-900/30 rounded-lg transition-all"
        >
          <ImageIcon className="w-5 h-5" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          className="hidden"
        />
        
        {/* 絵文字ボタン */}
        <button
          type="button"
          className="p-2.5 text-pink-500 hover:text-pink-600 hover:bg-pink-100 dark:hover:bg-pink-900/30 rounded-lg transition-all"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* メッセージ入力欄 */}
        <div className="flex-1 relative">
          <input
            type="text"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            placeholder="愛のメッセージを送ろう... 💕"
            className="w-full px-4 py-3 pr-12 couple-input rounded-full bg-pink-50/50 dark:bg-pink-950/20 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-700"
            maxLength={500}
          />
          {/* ハートアイコン */}
          <Heart className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-pink-300 dark:text-pink-700" />
        </div>

        {/* 送信ボタン */}
        <button
          type="submit"
          disabled={!message.trim() || isUploading}
          className="p-3 couple-button rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-110"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* 文字数カウンター */}
      {message.length > 0 && (
        <div className="mt-2 text-right">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {message.length}/500
          </span>
        </div>
      )}
    </form>
  );
} 