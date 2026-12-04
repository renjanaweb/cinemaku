import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type BookingInput = {
  showId?: string;
  name?: string;
  email?: string;
  phone?: string;
  seats?: string[];
};

function makeCode() {
  return "CK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function POST(request: Request) {
  let body: BookingInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data pemesanan tidak valid." }, { status: 400 });
  }

  const { showId, name, email, phone, seats } = body;
  if (!showId || !name?.trim() || !email?.trim() || !phone?.trim() ||
      !Array.isArray(seats) || seats.length === 0 ||
      seats.some((s) => typeof s !== "string") || new Set(seats).size !== seats.length) {
    return NextResponse.json({ error: "Lengkapi data dan pilih minimal satu kursi." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
  }

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const show = await tx.show.findUnique({ where: { id: showId } });
      if (!show) throw new Error("JADWAL_TIDAK_DITEMUKAN");

      const available = await tx.seat.findMany({
        where: { showId, code: { in: seats }, status: "AVAILABLE" }
      });
      if (available.length !== seats.length) throw new Error("KURSI_TIDAK_TERSEDIA");

      const created = await tx.booking.create({
        data: {
          code: makeCode(),
          showId,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          total: show.price * seats.length
        }
      });

      const update = await tx.seat.updateMany({
        where: { showId, code: { in: seats }, status: "AVAILABLE" },
        data: { status: "BOOKED", bookingId: created.id }
      });
      if (update.count !== seats.length) throw new Error("KURSI_TIDAK_TERSEDIA");

      return tx.booking.findUnique({
        where: { id: created.id },
        include: { show: true, seats: true }
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return NextResponse.json({ message: "Pemesanan berhasil.", booking }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "KURSI_TIDAK_TERSEDIA") {
      return NextResponse.json({ error: "Salah satu kursi baru saja dipesan orang lain. Muat ulang denah kursi." }, { status: 409 });
    }
    if (message === "JADWAL_TIDAK_DITEMUKAN") {
      return NextResponse.json({ error: "Jadwal tidak ditemukan." }, { status: 404 });
    }
    console.error(error);
    return NextResponse.json({ error: "Pemesanan gagal. Silakan coba lagi." }, { status: 500 });
  }
}
