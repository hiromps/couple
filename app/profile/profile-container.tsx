"use client";

import { useState, useEffect, useRef } from "react";
import { collection, query, where, getDocs, doc, updateDoc, orderBy, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/db";
import { Post } from "@/lib/types";
import { ImageIcon, Edit2, Save, X, UserPlus, Heart, MessageCircle, Image as ImageIcon2, Camera, Sparkles, Calendar } from "lucide-react";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";

interface UserData {
  id: string;
  fullName: string | null;
  username: string | null;
  imageUrl: string | null;
}

interface ProfileContainerProps {
  userData: UserData;
}

export function ProfileContainer({ userData }: ProfileContainerProps) {
  const { user: clerkUser } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    totalPhotos: 0,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ユーザーの投稿と統計情報を取得
  useEffect(() => {
    const fetchUserData = async () => {
      const postsQuery = query(
        collection(db, "posts"),
        where("authorId", "==", userData.id),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(postsQuery);
      const fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(fetchedPosts);

      // 統計情報の計算
      const totalLikes = fetchedPosts.reduce((sum, post) => sum + (post.likes?.length || 0), 0);
      const totalComments = fetchedPosts.reduce((sum, post) => sum + (post.replies?.length || 0), 0);
      const totalPhotos = fetchedPosts.filter(post => post.imageUrl).length;

      setStats({
        totalPosts: fetchedPosts.length,
        totalLikes,
        totalComments,
        totalPhotos,
      });
    };

    fetchUserData();
  }, [userData.id]);

  // プロフィール画像のアップロード
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("ファイルサイズは5MB以下にしてください");
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `profile-images/${userData.id}/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const imageUrl = await getDownloadURL(storageRef);

      // プロフィール画像のURLを更新
      const userRef = doc(db, "users", userData.id);
      await updateDoc(userRef, {
        profileImageUrl: imageUrl,
        updatedAt: serverTimestamp(),
      });

      // Clerkのプロフィール画像を更新
      if (clerkUser) {
        await clerkUser.setProfileImage({ file });
      }
    } catch (error) {
      console.error("Error uploading profile image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  // プロフィール情報の更新
  const handleProfileUpdate = async () => {
    try {
      const userRef = doc(db, "users", userData.id);
      await updateDoc(userRef, {
        bio,
        updatedAt: serverTimestamp(),
      });

      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* プロフィールヘッダー */}
      <div className="couple-card rounded-2xl p-8 relative overflow-hidden">
        {/* 背景装飾 */}
        <div className="absolute top-0 right-0 text-pink-200 dark:text-pink-800 opacity-10">
          <Heart className="w-32 h-32" />
        </div>
        
        <div className="flex items-start space-x-6 relative z-10">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-pink-200 dark:ring-pink-800 shadow-xl">
              {userData.imageUrl ? (
                <Image
                  src={userData.imageUrl}
                  alt="プロフィール画像"
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center">
                  <Heart className="w-16 h-16 text-white" />
                </div>
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-0 right-0 p-2 couple-button rounded-full shadow-lg group-hover:scale-110 transition-transform"
            >
              <Camera className="w-5 h-5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">{userData.fullName}</h1>
                  <Sparkles className="w-6 h-6 text-yellow-400" />
                </div>
                <p className="text-pink-500 dark:text-pink-400 font-medium">@{userData.username}</p>
              </div>
              <div className="flex items-center space-x-3">
                <Link
                  href="/connect"
                  className="couple-button px-4 py-2 rounded-full flex items-center space-x-2 text-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>パートナー接続</span>
                </Link>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-2 text-pink-500 hover:text-pink-600 hover:bg-pink-100 dark:hover:bg-pink-900/30 rounded-lg transition-all"
                >
                  {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            {isEditing ? (
              <div className="mt-4 space-y-4">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="あなたのことを教えてください... 💕"
                  className="w-full p-3 couple-input rounded-xl bg-pink-50/50 dark:bg-pink-950/20 placeholder-gray-500 dark:placeholder-gray-400"
                  rows={3}
                  maxLength={160}
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleProfileUpdate}
                    className="couple-button px-6 py-2 rounded-full flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>保存</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-gray-700 dark:text-gray-300 leading-relaxed">
                {bio || "プロフィールを設定して、パートナーにあなたのことを伝えましょう"}
              </p>
            )}
            
            {/* 統計情報 */}
            <div className="mt-6 grid grid-cols-4 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <MessageCircle className="w-4 h-4 text-pink-400" />
                  <span className="font-bold text-lg">{stats.totalPosts}</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">投稿</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Heart className="w-4 h-4 text-pink-400" />
                  <span className="font-bold text-lg">{stats.totalLikes}</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">いいね</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <ImageIcon2 className="w-4 h-4 text-pink-400" />
                  <span className="font-bold text-lg">{stats.totalPhotos}</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">写真</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Calendar className="w-4 h-4 text-pink-400" />
                  <span className="font-bold text-lg">365</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">日目</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 投稿一覧 */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-4">
          <Heart className="w-5 h-5 text-pink-500" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">思い出のタイムライン</h2>
        </div>
        
        {posts.length === 0 ? (
          <div className="couple-card rounded-2xl p-12 text-center">
            <Sparkles className="w-12 h-12 text-pink-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              まだ投稿がありません。最初の思い出を作りましょう！
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="couple-card rounded-2xl p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-800 dark:text-gray-200 leading-relaxed">{post.content}</p>
                  {post.imageUrl && (
                    <div className="mt-3 rounded-xl overflow-hidden shadow-md">
                      <Image
                        src={post.imageUrl}
                        alt="投稿画像"
                        width={500}
                        height={300}
                        className="w-full h-auto"
                      />
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button className="flex items-center space-x-1 text-pink-500 hover:text-pink-600 transition-colors">
                        <Heart className="w-4 h-4" />
                        <span className="text-sm">{post.likes?.length || 0}</span>
                      </button>
                      <button className="flex items-center space-x-1 text-gray-500 hover:text-pink-500 transition-colors">
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-sm">{post.replies?.length || 0}</span>
                      </button>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString("ja-JP", {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
} 