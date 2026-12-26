import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { PLANS, PlanId } from "@/lib/plans";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { plusUntil: true } });
  const active = !!user?.plusUntil && user.plusUntil > new Date();
  return NextResponse.json({ active, plusUntil: user?.plusUntil ?? null });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = await req.json();
  if (!Object.hasOwn(PLANS, plan)) return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  const { amount } = PLANS[plan as PlanId];

  // The price always comes from the server, never from the browser.
  const order = await getRazorpay().orders.create({
    amount,
    currency: "INR",
    notes: { purpose: "HeartLogs Plus", plan },
  });
  await prisma.plusOrder.create({
    data: { userId: session.user.id, plan, amount, razorpayOrderId: order.id },
  });

  return NextResponse.json({ orderId: order.id, amount, currency: "INR" });
}
