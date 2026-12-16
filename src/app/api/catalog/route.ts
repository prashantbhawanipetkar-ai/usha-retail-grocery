import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        where: { active: true, products: { some: { active: true, vegetarianVerified: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true, description: true },
      }),
      prisma.product.findMany({
        where: {
          active: true,
          vegetarianVerified: true,
          category: { active: true },
        },
        orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
        select: {
          id: true,
          sku: true,
          name: true,
          description: true,
          variant: true,
          packSizes: true,
          unitType: true,
          searchKeywords: true,
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    return NextResponse.json({ categories, products }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "The grocery catalogue is temporarily unavailable." },
      { status: 503 },
    );
  }
}
