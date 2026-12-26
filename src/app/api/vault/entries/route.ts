import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const entries = await prisma.entry.findMany({
    where: { userId: session.user.id },
    select: { id: true, title: true, content: true, updatedAt: true },
  });
  return NextResponse.json({ entries });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, updatedAt, title, content } = await req.json();
  if (typeof id !== "string" || typeof title !== "string" || typeof content !== "string" || !updatedAt) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  // Only replaces the version that was converted, so a newer edit is never overwritten.
  const result = await prisma.entry.updateMany({
    where: { id, userId: session.user.id, updatedAt: new Date(updatedAt) },
    data: { title, content, updatedAt: new Date(updatedAt) },
  });
  if (!result.count) return NextResponse.json({ error: "Entry changed" }, { status: 409 });
  return NextResponse.json({ success: true });
}
