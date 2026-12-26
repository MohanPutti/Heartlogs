import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlus, plusRequired } from "@/lib/plus";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isPlus(session.user.id))) return plusRequired();

  const year = Number(req.nextUrl.searchParams.get("year"));
  if (!Number.isInteger(year) || year < 1900 || year > 2200) {
    return NextResponse.json({ error: "Invalid year" }, { status: 400 });
  }

  // Padded by a day on each side; the page filters by the reader's local year.
  const entries = await prisma.entry.findMany({
    where: {
      userId: session.user.id,
      deletedAt: null,
      createdAt: { gte: new Date(Date.UTC(year - 1, 11, 31)), lt: new Date(Date.UTC(year + 1, 0, 2)) },
    },
    select: { id: true, title: true, content: true, mood: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ entries });
}
