import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const shows = await prisma.show.findMany({
    where: { filmTitle: "Selagi Kau Disini" },
    include: { seats: { orderBy: { code: "asc" } } },
    orderBy: [{ showDate: "asc" }, { showTime: "asc" }]
  });
  return NextResponse.json(shows);
}
