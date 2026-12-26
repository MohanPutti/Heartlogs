import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifySignature } from "@/lib/razorpay";
import { activatePlusOrder } from "@/lib/plus";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = await req.json();
  if (!orderId || !paymentId || !signature || !verifySignature(`${orderId}|${paymentId}`, String(signature))) {
    return NextResponse.json({ error: "Signature verification failed" }, { status: 400 });
  }
  const order = await prisma.plusOrder.findFirst({ where: { razorpayOrderId: orderId, userId: session.user.id } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await activatePlusOrder(orderId, paymentId);
  return NextResponse.json({ success: true });
}
