import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type IncomingItem = {
  productId?: unknown;
  packSize?: unknown;
  quantity?: unknown;
  preferredBrandNote?: unknown;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
    const customerMobile = typeof body.customerMobile === "string" ? body.customerMobile.replace(/\D/g, "") : "";
    const fulfilment = body.fulfilment;
    const items = body.items as IncomingItem[];

    if (customerName.length < 2 || customerName.length > 80) {
      return NextResponse.json({ error: "Please enter a valid name." }, { status: 400 });
    }
    if (!/^\d{10}$/.test(customerMobile)) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }
    if (fulfilment !== "HOME_DELIVERY" && fulfilment !== "STORE_PICKUP") {
      return NextResponse.json({ error: "Please choose delivery or store pickup." }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      return NextResponse.json({ error: "Your list must contain between 1 and 50 products." }, { status: 400 });
    }

    const normalized = items.map((item) => ({
      productId: typeof item.productId === "string" ? item.productId : "",
      packSize: typeof item.packSize === "string" ? item.packSize.slice(0, 60) : "",
      quantity: Number(item.quantity),
      preferredBrandNote: typeof item.preferredBrandNote === "string" ? item.preferredBrandNote.trim().slice(0, 200) : "",
    }));

    if (normalized.some((item) => !item.productId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
      return NextResponse.json({ error: "Please check product quantities and try again." }, { status: 400 });
    }

    const productIds = [...new Set(normalized.map((item) => item.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true, vegetarianVerified: true, category: { active: true } },
      select: { id: true, name: true, packSizes: true },
    });
    if (products.length !== productIds.length) {
      return NextResponse.json({ error: "One or more products are no longer available. Please refresh your list." }, { status: 400 });
    }

    const productMap = new Map(products.map((product) => [product.id, product]));
    for (const item of normalized) {
      const product = productMap.get(item.productId)!;
      if (item.packSize && product.packSizes.length && !product.packSizes.includes(item.packSize)) {
        return NextResponse.json({ error: "A selected pack size is no longer available. Please refresh your list." }, { status: 400 });
      }
    }

    const order = await prisma.shoppingList.create({
      data: {
        customerName,
        customerMobile,
        fulfilment,
        items: {
          create: normalized.map((item) => ({
            productId: item.productId,
            productName: productMap.get(item.productId)!.name,
            selectedPackSize: item.packSize || null,
            quantity: item.quantity,
            preferredBrandNote: item.preferredBrandNote || null,
          })),
        },
      },
      select: { id: true, createdAt: true },
    });

    const setting = await prisma.storeSetting.findUnique({ where: { key: "whatsapp_number" }, select: { value: true } });
    const whatsappNumber = (setting?.value || process.env.STORE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
    return NextResponse.json({ orderId: order.id, whatsappNumber: /^\d{10,15}$/.test(whatsappNumber) ? whatsappNumber : null }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We could not save your list just now. Please try again shortly." }, { status: 503 });
  }
}
