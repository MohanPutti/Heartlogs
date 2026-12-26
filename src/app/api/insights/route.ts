import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlus, plusRequired } from "@/lib/plus";

// Returns moods, dates and tag names only. Entry text is never read here.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isPlus(session.user.id))) return plusRequired();

  const entries = await prisma.entry.findMany({
    where: { userId: session.user.id, deletedAt: null, mood: { not: null } },
    select: { mood: true, createdAt: true, entryTags: { select: { tag: { select: { name: true } } } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    entries: entries.map((e) => ({
      mood: e.mood,
      createdAt: e.createdAt,
      tags: e.entryTags.map((t) => t.tag.name),
    })),
  });
}
