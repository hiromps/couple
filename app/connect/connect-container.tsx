"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/db";
import { UserPlus, Check, X } from "lucide-react";
import Image from "next/image";

interface UserData {
  id: string;
  fullName: string | null;
  username: string | null;
  imageUrl: string | null;
}

interface ConnectContainerProps {
  userData: UserData;
}

export function ConnectContainer({ userData }: ConnectContainerProps) {
  const [partnerCode, setPartnerCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ユーザーデータの初期化
  useEffect(() => {
    const initializeUserData = async () => {
      try {
        const userRef = doc(db, "users", userData.id);
        const userDoc = await getDocs(query(collection(db, "users"), where("id", "==", userData.id)));
        
        if (userDoc.empty) {
          // ユーザーデータが存在しない場合は初期化
          await setDoc(userRef, {
            id: userData.id,
            fullName: userData.fullName,
            username: userData.username,
            imageUrl: userData.imageUrl,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        console.error("Error initializing user data:", error);
        setError("ユーザーデータの初期化に失敗しました");
      }
    };

    initializeUserData();
  }, [userData]);

  // 6桁の数字のパートナーコードを生成
  const generatePartnerCode = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      // 6桁の数字を生成（100000から999999の範囲）
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const userRef = doc(db, "users", userData.id);
      
      // 既存のユーザーデータを取得
      const userDoc = await getDocs(query(collection(db, "users"), where("id", "==", userData.id)));
      
      if (userDoc.empty) {
        // ユーザーデータが存在しない場合は新規作成
        await setDoc(userRef, {
          id: userData.id,
          fullName: userData.fullName,
          username: userData.username,
          imageUrl: userData.imageUrl,
          partnerCode: code,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        // 既存のユーザーデータを更新
        await updateDoc(userRef, {
          partnerCode: code,
          updatedAt: serverTimestamp(),
        });
      }
      
      setPartnerCode(code);
      setSuccess("パートナーコードを生成しました");
    } catch (error) {
      console.error("Error generating partner code:", error);
      if (error instanceof Error) {
        setError(`パートナーコードの生成に失敗しました: ${error.message}`);
      } else {
        setError("パートナーコードの生成に失敗しました");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // パートナーとの接続
  const connectWithPartner = async () => {
    if (!partnerCode) {
      setError("パートナーコードを入力してください");
      return;
    }

    setIsConnecting(true);
    setError(null);
    try {
      // パートナーコードを持つユーザーを検索
      const usersQuery = query(
        collection(db, "users"),
        where("partnerCode", "==", partnerCode)
      );
      const snapshot = await getDocs(usersQuery);

      if (snapshot.empty) {
        setError("無効なパートナーコードです");
        return;
      }

      const partnerDoc = snapshot.docs[0];
      const partnerData = partnerDoc.data();

      // 自分自身のコードは使用できない
      if (partnerDoc.id === userData.id) {
        setError("自分のパートナーコードは使用できません");
        return;
      }

      // パートナー情報を更新
      const userRef = doc(db, "users", userData.id);
      await updateDoc(userRef, {
        partnerId: partnerDoc.id,
        partnerName: partnerData.fullName,
        partnerUsername: partnerData.username,
        partnerImageUrl: partnerData.imageUrl,
        updatedAt: serverTimestamp(),
      });

      setSuccess("パートナーと接続しました！");
      setPartnerCode("");
    } catch (error) {
      console.error("Error connecting with partner:", error);
      setError("パートナーとの接続に失敗しました");
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold mb-6">パートナー接続</h1>

        {/* パートナーコード生成セクション */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">パートナーコードを生成</h2>
          <p className="text-gray-600 dark:text-gray-400">
            パートナーコードを生成して、パートナーと共有してください。
          </p>
          <button
            onClick={generatePartnerCode}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            <UserPlus className="w-5 h-5" />
            <span>{isGenerating ? "生成中..." : "パートナーコードを生成"}</span>
          </button>
          {partnerCode && (
            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <p className="text-center text-2xl font-mono tracking-wider">{partnerCode}</p>
            </div>
          )}
        </div>

        {/* パートナーコード入力セクション */}
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold">パートナーコードを入力</h2>
          <p className="text-gray-600 dark:text-gray-400">
            パートナーから共有されたコードを入力してください。
          </p>
          <div className="flex space-x-2">
            <input
              type="text"
              value={partnerCode}
              onChange={(e) => {
                // 数字のみを許可
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value.length <= 6) {
                  setPartnerCode(value);
                }
              }}
              placeholder="6桁の数字を入力"
              className="flex-1 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 font-mono tracking-wider"
              maxLength={6}
            />
            <button
              onClick={connectWithPartner}
              disabled={isConnecting}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
            >
              {isConnecting ? "接続中..." : "接続"}
            </button>
          </div>
        </div>

        {/* エラーメッセージ */}
        {error && (
          <div className="mt-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-100 rounded-lg flex items-center space-x-2">
            <X className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* 成功メッセージ */}
        {success && (
          <div className="mt-4 p-4 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-100 rounded-lg flex items-center space-x-2">
            <Check className="w-5 h-5" />
            <span>{success}</span>
          </div>
        )}
      </div>
    </div>
  );
} 