"use client";

import { useState, useEffect, useRef } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/db";
import { Post } from "@/lib/types";
import { Camera, Heart, Calendar, Download, Grid3x3, Square, Sparkles, X } from "lucide-react";
import Image from "next/image";

interface AlbumContainerProps {
  userId: string;
}

interface Photo {
  id: string;
  url: string;
  createdAt: any;
  postId: string;
  likes: number;
}

export function AlbumContainer({ userId }: AlbumContainerProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "single">("grid");
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 写真の取得
  useEffect(() => {
    const fetchPhotos = async () => {
      const postsQuery = query(
        collection(db, "posts"),
        where("imageUrl", "!=", null),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(postsQuery);
      const fetchedPhotos = snapshot.docs
        .map(doc => {
          const data = doc.data() as Post;
          if (data.imageUrl) {
            return {
              id: doc.id,
              url: data.imageUrl,
              createdAt: data.createdAt,
              postId: doc.id,
              likes: data.likes?.length || 0,
            };
          }
          return null;
        })
        .filter(photo => photo !== null) as Photo[];
      
      setPhotos(fetchedPhotos);
    };

    fetchPhotos();
  }, []);

  // 写真のアップロード
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("ファイルサイズは10MB以下にしてください");
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `album/${userId}/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const imageUrl = await getDownloadURL(storageRef);

      // 新しい写真を追加（実際にはpostsコレクションに追加）
      // ここでは表示のみ更新
      const newPhoto: Photo = {
        id: Date.now().toString(),
        url: imageUrl,
        createdAt: new Date(),
        postId: "",
        likes: 0,
      };
      setPhotos([newPhoto, ...photos]);
    } catch (error) {
      console.error("Error uploading photo:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="couple-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold couple-gradient-text">思い出のアルバム</h1>
              <p className="text-gray-600 dark:text-gray-400">ふたりの大切な瞬間</p>
            </div>
          </div>
          <Sparkles className="w-6 h-6 text-yellow-400" />
        </div>

        {/* 統計情報 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-pink-50 dark:bg-pink-950/20 rounded-xl">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Camera className="w-5 h-5 text-pink-500" />
              <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">{photos.length}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">枚の写真</p>
          </div>
          <div className="text-center p-4 bg-pink-50 dark:bg-pink-950/20 rounded-xl">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Heart className="w-5 h-5 text-pink-500" />
              <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                {photos.reduce((sum, photo) => sum + photo.likes, 0)}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">いいね</p>
          </div>
          <div className="text-center p-4 bg-pink-50 dark:bg-pink-950/20 rounded-xl">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Calendar className="w-5 h-5 text-pink-500" />
              <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">365</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">日間</p>
          </div>
        </div>

        {/* アクションボタン */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="couple-button px-6 py-3 rounded-full flex items-center space-x-2"
          >
            <Camera className="w-5 h-5" />
            <span>写真を追加</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            accept="image/*"
            className="hidden"
          />

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-pink-500 text-white"
                  : "text-gray-500 hover:text-pink-500 hover:bg-pink-100 dark:hover:bg-pink-900/30"
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("single")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "single"
                  ? "bg-pink-500 text-white"
                  : "text-gray-500 hover:text-pink-500 hover:bg-pink-100 dark:hover:bg-pink-900/30"
              }`}
            >
              <Square className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 写真グリッド */}
      {photos.length === 0 ? (
        <div className="couple-card rounded-2xl p-12 text-center">
          <Heart className="w-16 h-16 text-pink-300 mx-auto mb-4 heartbeat" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            まだ写真がありません
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            最初の思い出を追加してみましょう
          </p>
        </div>
      ) : (
        <div className={`${
          viewMode === "grid" 
            ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" 
            : "space-y-6"
        }`}>
          {photos.map((photo) => (
            <div
              key={photo.id}
              className={`group relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer ${
                viewMode === "single" ? "couple-card p-4" : ""
              }`}
              onClick={() => setSelectedPhoto(photo)}
            >
              {viewMode === "grid" ? (
                <div className="aspect-square relative">
                  <Image
                    src={photo.url}
                    alt="アルバムの写真"
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-2 left-2 flex items-center space-x-2 text-white">
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">{photo.likes}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <Image
                      src={photo.url}
                      alt="アルバムの写真"
                      width={800}
                      height={600}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button className="flex items-center space-x-2 text-pink-500 hover:text-pink-600 transition-colors">
                        <Heart className="w-5 h-5" />
                        <span>{photo.likes}</span>
                      </button>
                      <button className="flex items-center space-x-2 text-gray-500 hover:text-pink-500 transition-colors">
                        <Download className="w-5 h-5" />
                        <span>保存</span>
                      </button>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {photo.createdAt && new Date(photo.createdAt.seconds * 1000).toLocaleDateString("ja-JP")}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 写真詳細モーダル */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl">
            <Image
              src={selectedPhoto.url}
              alt="選択された写真"
              width={1200}
              height={800}
              className="w-auto h-auto max-w-full max-h-[90vh] object-contain"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPhoto(null);
              }}
              className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}