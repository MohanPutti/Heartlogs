import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSealed } from "@/lib/crypto";

export async function rejectPlaintext(userId: string, title?: string, content?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { encWrappedKey: true } });
  if (!user?.encWrappedKey) return null;
  // An empty title carries no text, so it may stay empty.
  if ((title && !isSealed(title)) || (content && !isSealed(content))) {
    return NextResponse.json({ error: "Encryption is on. Reload the page and unlock your diary." }, { status: 409 });
  }
  return null;
}
