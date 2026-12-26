import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlus, plusRequired } from "@/lib/plus";

const MAX_SIZE_BYTES = 8 * 1024 * 1024;
const MAX_PER_ENTRY = 10;
const ALLOWED_TYPES: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "m4a", "audio/ogg": "ogg" };

type Params = { params: Promise<{ id: string }> };

async function ownedEntry({ params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { id } = await params;
  const entry = await prisma.entry.findFirst({ where: { id, userId: session.user.id, deletedAt: null } });
  return entry && { id, userId: session.user.id };
}
const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function GET(_req: NextRequest, context: Params) {
  const entry = await ownedEntry(context);
  if (!entry) return notFound();
  const notes = await prisma.entryImage.findMany({
    where: { entryId: entry.id, mimeType: { startsWith: "audio/" } },
    select: { id: true, url: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ notes });
}

export async function POST(req: NextRequest, context: Params) {
  const entry = await ownedEntry(context);
  if (!entry) return notFound();
  if (!(await isPlus(entry.userId))) return plusRequired();

  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  // Browsers add codec details, such as "audio/webm;codecs=opus".
  const mimeType = file.type.split(";")[0];
  const extension = ALLOWED_TYPES[mimeType];
  if (!extension) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  if (file.size > MAX_SIZE_BYTES) return NextResponse.json({ error: "Recording is too large" }, { status: 400 });
  const count = await prisma.entryImage.count({ where: { entryId: entry.id, mimeType: { startsWith: "audio/" } } });
  if (count >= MAX_PER_ENTRY) return NextResponse.json({ error: "This entry has the most voice notes it can hold" }, { status: 400 });

  const filename = `${randomUUID()}.${extension}`;
  const dir = path.join(process.cwd(), "uploads", entry.id);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  const note = await prisma.entryImage.create({
    data: { entryId: entry.id, url: `/api/uploads/${entry.id}/${filename}`, filename, mimeType, size: file.size },
  });
  return NextResponse.json({ id: note.id, url: note.url });
}

export async function DELETE(req: NextRequest, context: Params) {
  const entry = await ownedEntry(context);
  if (!entry) return notFound();
  const noteId = req.nextUrl.searchParams.get("noteId") ?? "";
  const note = await prisma.entryImage.findFirst({
    where: { id: noteId, entryId: entry.id, mimeType: { startsWith: "audio/" } },
  });
  if (!note) return notFound();
  await prisma.entryImage.delete({ where: { id: note.id } });
  await unlink(path.join(process.cwd(), "uploads", entry.id, note.filename)).catch(() => {});
  return NextResponse.json({ success: true });
}
