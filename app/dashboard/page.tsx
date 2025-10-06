"use client";

import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const { user } = useUser();
  const [connectionCode, setConnectionCode] = useState("");
  const [loading, setLoading] = useState(false);

  const generateConnectionCode = async () => {
    setLoading(true);
    try {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      await setDoc(doc(db, "couples", code), {
        userId: user?.id,
        status: "pending",
        createdAt: new Date(),
      });
      toast.success("接続コードを生成しました");
      setConnectionCode(code);
    } catch (error) {
      toast.error("エラーが発生しました");
    }
    setLoading(false);
  };

  const connectWithPartner = async (code: string) => {
    setLoading(true);
    try {
      const coupleRef = doc(db, "couples", code);
      const coupleDoc = await getDoc(coupleRef);

      if (!coupleDoc.exists()) {
        toast.error("無効な接続コードです");
        return;
      }

      const coupleData = coupleDoc.data();
      if (coupleData.status !== "pending") {
        toast.error("この接続コードは既に使用されています");
        return;
      }

      await setDoc(coupleRef, {
        ...coupleData,
        partnerId: user?.id,
        status: "connected",
      }, { merge: true });

      toast.success("パートナーと接続しました！");
    } catch (error) {
      toast.error("エラーが発生しました");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-100 to-teal-100 dark:from-rose-950 dark:to-teal-950 p-4">
      <div className="container mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>カップル接続</CardTitle>
            <CardDescription>パートナーと接続して、2人だけの空間を作りましょう</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-medium">新しい接続を作成</h3>
              <Button
                onClick={generateConnectionCode}
                disabled={loading}
                className="w-full bg-rose-500 hover:bg-rose-600"
              >
                接続コードを生成
              </Button>
              {connectionCode && (
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">あなたの接続コード:</p>
                  <p className="text-2xl font-bold">{connectionCode}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-medium">既存の接続に参加</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="接続コードを入力"
                  value={connectionCode}
                  onChange={(e) => setConnectionCode(e.target.value)}
                />
                <Button
                  onClick={() => connectWithPartner(connectionCode)}
                  disabled={loading || !connectionCode}
                >
                  接続
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}