"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Image, User, Heart } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  const navItems = [
    { path: "/", icon: Home, label: "タイムライン" },
    { path: "/chat", icon: MessageCircle, label: "メッセージ" },
    { path: "/album", icon: Image, label: "アルバム" },
    { path: "/profile", icon: User, label: "プロフィール" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-pink-100 dark:border-pink-900/30 shadow-lg">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`relative flex flex-col items-center justify-center w-full h-full transition-all group ${
                  active
                    ? "text-pink-500"
                    : "text-gray-500 dark:text-gray-400 hover:text-pink-400"
                }`}
              >
                {/* アクティブ時の背景エフェクト */}
                {active && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-full blur-xl" />
                  </div>
                )}
                
                {/* アイコンコンテナ */}
                <div className={`relative transition-transform ${active ? "scale-110" : "group-hover:scale-105"}`}>
                  <Icon className={`w-6 h-6 ${active ? "heartbeat" : ""}`} />
                  
                  {/* ハートデコレーション（アクティブ時） */}
                  {active && (
                    <Heart className="absolute -top-1 -right-1 w-3 h-3 text-pink-400 fill-current" />
                  )}
                </div>
                
                {/* ラベル */}
                <span className={`text-xs mt-1 font-medium ${active ? "text-pink-600 dark:text-pink-400" : ""}`}>
                  {item.label}
                </span>
                
                {/* アクティブインジケーター */}
                {active && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-pink-500 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}