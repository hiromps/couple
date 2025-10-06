"use client";

import { Message } from "@/lib/types";
import Image from "next/image";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { Heart, Check, CheckCheck } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  isOwnMessage: boolean;
}

export function ChatMessage({ message, isOwnMessage }: ChatMessageProps) {
  return (
    <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} group`}>
      <div className={`flex items-end space-x-2 max-w-[70%] ${isOwnMessage ? "flex-row-reverse space-x-reverse" : ""}`}>
        {/* アバター */}
        <div className={`flex-shrink-0 ${isOwnMessage ? "ml-2" : "mr-2"}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isOwnMessage
              ? "bg-gradient-to-br from-pink-400 to-rose-400"
              : "bg-gradient-to-br from-purple-400 to-pink-400"
          }`}>
            <Heart className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* メッセージバブル */}
        <div
          className={`rounded-2xl px-4 py-3 shadow-sm transition-all hover:shadow-md ${
            isOwnMessage
              ? "bg-gradient-to-br from-pink-500 to-rose-500 text-white"
              : "bg-white dark:bg-gray-800 border border-pink-100 dark:border-pink-900/30"
          }`}
        >
          {message.imageUrl && (
            <div className="mb-2">
              <Image
                src={message.imageUrl}
                alt="メッセージ画像"
                width={300}
                height={200}
                className="rounded-xl shadow-md"
              />
            </div>
          )}
          <p className={`break-words leading-relaxed ${
            isOwnMessage ? "text-white" : "text-gray-800 dark:text-gray-200"
          }`}>
            {message.content}
          </p>
          <div
            className={`flex items-center justify-end space-x-2 text-xs mt-2 ${
              isOwnMessage ? "text-white/80" : "text-gray-500 dark:text-gray-400"
            }`}
          >
            <span>{format(message.createdAt, "HH:mm", { locale: ja })}</span>
            {isOwnMessage && (
              <span>
                {message.isRead ? (
                  <CheckCheck className="w-4 h-4" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ハートリアクション（ホバー時表示） */}
      <div className={`opacity-0 group-hover:opacity-100 transition-opacity ${
        isOwnMessage ? "mr-2" : "ml-2"
      }`}>
        <button className="p-1 hover:bg-pink-100 dark:hover:bg-pink-900/30 rounded-full transition-colors">
          <Heart className="w-4 h-4 text-pink-400 hover:text-pink-500" />
        </button>
      </div>
    </div>
  );
}