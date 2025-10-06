"use client";

import { useState, useEffect, useRef } from "react";
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/db";
import { Post } from "@/lib/types";
import { ImageIcon, Heart, MessageCircle, Share2, Trash2, Sparkles, Camera } from "lucide-react";
import Image from "next/image";

interface TimelineContainerProps {
  userId: string;
}

export function TimelineContainer({ userId }: TimelineContainerProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 投稿の取得
  useEffect(() => {
    const postsQuery = query(
      collection(db, "posts"),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(fetchedPosts);
    });

    return () => unsubscribe();
  }, []);

  // いいねの切り替え
  const toggleLike = async (postId: string, currentLikes: string[]) => {
    try {
      const postRef = doc(db, "posts", postId);
      if (currentLikes.includes(userId)) {
        await updateDoc(postRef, {
          likes: arrayRemove(userId)
        });
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(userId)
        });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  // リプライの送信
  const handleReply = async (postId: string) => {
    if (!replyContent.trim()) return;

    try {
      await addDoc(collection(db, "posts"), {
        authorId: userId,
        content: replyContent,
        parentId: postId,
        likes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setReplyContent("");
      setReplyTo(null);
    } catch (error) {
      console.error("Error replying:", error);
    }
  };

  // 投稿の削除
  const handleDelete = async (postId: string) => {
    if (!confirm("この投稿を削除してもよろしいですか？")) return;

    try {
      const postRef = doc(db, "posts", postId);
      await updateDoc(postRef, {
        isDeleted: true,
        content: "この投稿は削除されました",
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  // 新規投稿
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    try {
      await addDoc(collection(db, "posts"), {
        authorId: userId,
        content: newPost,
        likes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setNewPost("");
    } catch (error) {
      console.error("Error posting:", error);
    }
  };

  // 画像アップロード
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("ファイルサイズは5MB以下にしてください");
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `post-images/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const imageUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "posts"), {
        authorId: userId,
        content: newPost,
        imageUrl,
        likes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setNewPost("");
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 投稿フォーム */}
      <div className="couple-card rounded-2xl p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-pink-500" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">今の気持ちをシェア</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="今日はどんな素敵なことがあった？💕"
            className="w-full p-3 bg-pink-50/50 dark:bg-pink-950/20 border-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-700 rounded-xl resize-none placeholder-gray-500 dark:placeholder-gray-400"
            rows={3}
            maxLength={280}
          />
          <div className="flex items-center justify-between border-t border-pink-100 dark:border-pink-900/30 pt-4">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="text-pink-500 hover:text-pink-600 transition-colors p-2 hover:bg-pink-100 dark:hover:bg-pink-900/30 rounded-lg"
              >
                <Camera className="w-5 h-5" />
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {newPost.length}/280
              </span>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="submit"
              disabled={!newPost.trim() || isUploading}
              className="couple-button px-6 py-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <span>投稿する</span>
              <Heart className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* 投稿一覧 */}
      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="couple-card rounded-2xl p-5 transition-all hover:shadow-xl">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-800 dark:text-gray-200">愛する人</span>
                    <span className="text-pink-500 dark:text-pink-400 text-sm">
                      @sweetheart
                    </span>
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                  </div>
                  {post.authorId === userId && (
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-gray-800 dark:text-gray-200 leading-relaxed">
                  {post.content}
                </p>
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
                <div className="flex items-center space-x-6 mt-4">
                  <button
                    onClick={() => setReplyTo(post.id)}
                    className="flex items-center space-x-2 text-gray-500 hover:text-pink-500 transition-colors group"
                  >
                    <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="text-sm">0</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-500 hover:text-pink-500 transition-colors group">
                    <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="text-sm">0</span>
                  </button>
                  <button
                    onClick={() => toggleLike(post.id, post.likes)}
                    className={`flex items-center space-x-2 transition-all group ${
                      post.likes.includes(userId)
                        ? "text-pink-500"
                        : "text-gray-500 hover:text-pink-500"
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 transition-all ${
                        post.likes.includes(userId)
                          ? "fill-current heartbeat"
                          : "group-hover:scale-110"
                      }`}
                    />
                    <span className="text-sm">{post.likes.length}</span>
                  </button>
                </div>

                {/* リプライフォーム */}
                {replyTo === post.id && (
                  <div className="mt-4 border-t border-pink-100 dark:border-pink-900/30 pt-4">
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="優しい言葉を送ろう... 💌"
                      className="w-full p-3 bg-pink-50/50 dark:bg-pink-950/20 border couple-input rounded-xl focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-700 resize-none placeholder-gray-500 dark:placeholder-gray-400"
                      rows={2}
                      maxLength={280}
                    />
                    <div className="flex justify-end mt-3 space-x-2">
                      <button
                        onClick={() => setReplyTo(null)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                      >
                        キャンセル
                      </button>
                      <button
                        onClick={() => handleReply(post.id)}
                        disabled={!replyContent.trim()}
                        className="couple-button px-4 py-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        返信する
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 