import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PLANS, PlanId } from "@/lib/plans";

export async function isPlus(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plusUntil: true } });
  return !!user?.plusUntil && user.plusUntil > new Date();
}

export const plusRequired = () =>
  NextResponse.json({ error: "This is a HeartLogs Plus feature" }, { status: 402 });

// Safe to call more than once for the same order (browser callback and webhook).
export async function activatePlusOrder(razorpayOrderId: string, razorpayPaymentId: string) {
  return prisma.$transaction(async (tx) => {
    const claimed = await tx.plusOrder.updateMany({
      where: { razorpayOrderId, status: "created" },
      data: { status: "paid", razorpayPaymentId },
    });
    if (claimed.count !== 1) return false;

    const order = await tx.plusOrder.findUniqueOrThrow({ where: { razorpayOrderId } });
    const user = await tx.user.findUniqueOrThrow({ where: { id: order.userId }, select: { plusUntil: true } });
    // Renewing early adds to the time already paid for.
    const from = user.plusUntil && user.plusUntil > new Date() ? user.plusUntil : new Date();
    const plusUntil = new Date(from.getTime() + PLANS[order.plan as PlanId].days * 86400000);
    await tx.user.update({ where: { id: order.userId }, data: { plusUntil } });
    return true;
  });
}
