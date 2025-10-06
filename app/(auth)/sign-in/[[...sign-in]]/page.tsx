import { SignIn } from "@clerk/nextjs";
import { Heart, Sparkles } from "lucide-react";

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center couple-gradient relative overflow-hidden p-4">
      {/* 背景装飾 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 text-pink-200 dark:text-pink-800 opacity-20">
          <Heart className="w-24 h-24 float-heart" />
        </div>
        <div className="absolute top-1/4 right-20 text-rose-200 dark:text-rose-800 opacity-20">
          <Heart className="w-16 h-16 float-heart" style={{ animationDelay: '1s' }} />
        </div>
        <div className="absolute bottom-20 left-1/4 text-pink-200 dark:text-pink-800 opacity-20">
          <Heart className="w-20 h-20 float-heart" style={{ animationDelay: '2s' }} />
        </div>
        <div className="absolute bottom-1/3 right-1/4 text-rose-200 dark:text-rose-800 opacity-20">
          <Sparkles className="w-12 h-12 float-heart" style={{ animationDelay: '1.5s' }} />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Heart className="w-12 h-12 text-pink-500 heartbeat" />
          </div>
          <h1 className="text-3xl font-bold couple-gradient-text mb-2">
            おかえりなさい
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            大切な人との思い出の場所へ
          </p>
        </div>

        <SignIn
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
          <p>初めての方は
            <a href="/sign-up" className="text-pink-600 hover:text-pink-700 dark:text-pink-400 dark:hover:text-pink-300 font-medium ml-1">
              新規登録
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}