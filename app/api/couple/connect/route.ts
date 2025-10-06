import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { Couple } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const user = await currentUser();
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { code } = await req.json();

    // コードからパートナーを検索
    const partner = await db.collection("users").where("connectionCode", "==", code).get();
    
    if (partner.empty) {
      return new NextResponse("Invalid code", { status: 400 });
    }

    const partnerData = partner.docs[0].data();

    // 既存のカップルをチェック
    const existingCouple = await db.collection("couples")
      .where("partner1Id", "in", [user.id, partnerData.id])
      .where("partner2Id", "in", [user.id, partnerData.id])
      .get();

    if (!existingCouple.empty) {
      return new NextResponse("Already connected", { status: 400 });
    }

    // 新しいカップルを作成
    const couple: Couple = {
      id: crypto.randomUUID(),
      partner1Id: user.id,
      partner2Id: partnerData.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("couples").doc(couple.id).set(couple);

    return NextResponse.json(couple);
  } catch (error) {
    console.error("[COUPLE_CONNECT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 