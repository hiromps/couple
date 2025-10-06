import { SignUp } from "@clerk/nextjs";
import { Heart, Sparkles, Users } from "lucide-react";

export function generateStaticParams() {
  return [
    { signUp: [] },
    { signUp: ['sign-up'] }
  ];
}

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center couple-gradient relative overflow-hidden p-4">
      {/* 背景装飾 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-10 text-pink-200 dark:text-pink-800 opacity-20">
          <Heart className="w-32 h-32 float-heart" />
        </div>
        <div className="absolute top-1/3 left-20 text-rose-200 dark:text-rose-800 opacity-20">
          <Users className="w-20 h-20 float-heart" style={{ animationDelay: '1.5s' }} />
        </div>
        <div className="absolute bottom-1/4 right-1/3 text-pink-200 dark:text-pink-800 opacity-20">
          <Heart className="w-16 h-16 float-heart" style={{ animationDelay: '0.5s' }} />
        </div>
        <div className="absolute bottom-10 left-1/4 text-rose-200 dark:text-rose-800 opacity-20">
          <Sparkles className="w-14 h-14 float-heart" style={{ animationDelay: '2s' }} />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Heart className="w-12 h-12 text-pink-500 heartbeat" />
              <Sparkles className="w-6 h-6 text-yellow-400 absolute -top-1 -right-1" />
            </div>
          </div>
          <h1 className="text-3xl font-bold couple-gradient-text mb-2">
            ふたりの物語を始めよう
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            大切な人と特別な空間を作りましょう
          </p>
        </div>

        <SignUp
          appearance={{
            elements: {
              rootBox: "mx-auto w-full",
              card: "couple-card rounded-2xl p-8",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              socialButtonsBlockButton: "couple-button rounded-lg",
              formButtonPrimary: "couple-button rounded-lg",
              formFieldInput: "couple-input rounded-lg",
              footerActionLink: "text-pink-600 hover:text-pink-700 dark:text-pink-400 dark:hover:text-pink-300",
              identityPreviewEditButtonIcon: "text-pink-600 dark:text-pink-400",
              formFieldLabel: "text-gray-700 dark:text-gray-300 font-medium",
              dividerLine: "bg-pink-200 dark:bg-pink-800",
              dividerText: "text-gray-500 dark:text-gray-400",
            },
          }}
        />

        {/* フッター */}
        <div className="text-center mt-6 text-sm text-gray-600 dark:text-gray-400">
          <p>すでにアカウントをお持ちの方は
            <a href="/sign-in" className="text-pink-600 hover:text-pink-700 dark:text-pink-400 dark:hover:text-pink-300 font-medium ml-1">
              ログイン
            </a>
          </p>
        </div>

        {/* 特徴 */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="text-gray-600 dark:text-gray-400">
            <Heart className="w-8 h-8 mx-auto mb-2 text-pink-400" />
            <p className="text-xs">思い出を共有</p>
          </div>
          <div className="text-gray-600 dark:text-gray-400">
            <Users className="w-8 h-8 mx-auto mb-2 text-pink-400" />
            <p className="text-xs">ふたりだけの空間</p>
          </div>
          <div className="text-gray-600 dark:text-gray-400">
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-pink-400" />
            <p className="text-xs">特別な瞬間</p>
          </div>
        </div>
      </div>
    </div>
  );
}