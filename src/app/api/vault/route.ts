import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlus, plusRequired } from "@/lib/plus";

async function userId() {
  return (await auth())?.user?.id;
}
const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
const isText = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length < 500;

export async function GET() {
  const id = await userId();
  if (!id) return unauthorized();
  const user = await prisma.user.findUnique({
    where: { id },
    select: { encSalt: true, encWrappedKey: true, encRecoveryWrappedKey: true },
  });
  return NextResponse.json({
    enabled: !!user?.encWrappedKey,
    salt: user?.encSalt,
    wrappedKey: user?.encWrappedKey,
    recoveryWrappedKey: user?.encRecoveryWrappedKey,
  });
}

// Turn encryption on.
export async function POST(req: NextRequest) {
  const id = await userId();
  if (!id) return unauthorized();
  if (!(await isPlus(id))) return plusRequired();
  const { salt, wrappedKey, recoveryWrappedKey } = await req.json();
  if (![salt, wrappedKey, recoveryWrappedKey].every(isText)) return badRequest("Missing fields");

  // Never replace an existing key: entries locked with it would be lost.
  const result = await prisma.user.updateMany({
    where: { id, encWrappedKey: null },
    data: { encSalt: salt, encWrappedKey: wrappedKey, encRecoveryWrappedKey: recoveryWrappedKey },
  });
  if (!result.count) return badRequest("Encryption is already on");
  return NextResponse.json({ success: true });
}

// Change the passphrase. Works after Plus ends, so nobody gets locked out.
export async function PUT(req: NextRequest) {
  const id = await userId();
  if (!id) return unauthorized();
  const { wrappedKey } = await req.json();
  if (!isText(wrappedKey)) return badRequest("Missing fields");
  const result = await prisma.user.updateMany({
    where: { id, encWrappedKey: { not: null } },
    data: { encWrappedKey: wrappedKey },
  });
  if (!result.count) return badRequest("Encryption is off");
  return NextResponse.json({ success: true });
}

// Turn encryption off, only once every entry is readable again.
export async function DELETE() {
  const id = await userId();
  if (!id) return unauthorized();
  const locked = await prisma.entry.count({
    where: { userId: id, OR: [{ title: { startsWith: "enc:v1:" } }, { content: { startsWith: "enc:v1:" } }] },
  });
  if (locked) return badRequest("Some entries are still encrypted. Please try again.");
  await prisma.user.update({
    where: { id },
    data: { encSalt: null, encWrappedKey: null, encRecoveryWrappedKey: null },
  });
  return NextResponse.json({ success: true });
}
