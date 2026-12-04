import { PrismaClient, SeatStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const filmTitle = "Selagi Kau Disini";
  const date = new Date("2026-12-15T00:00:00.000+07:00");
  const times = ["11:05", "13:00"];
  const seatCodes = [
    "A1","A2","A3","A4","A5","A6","A7","A8",
    "B1","B2","B3","B4","B5","B6","B7","B8",
    "C1","C2","C3","C4"
  ];

  for (const time of times) {
    const show = await prisma.show.upsert({
      where: { showDate_showTime_filmTitle: { showDate: date, showTime: time, filmTitle } },
      update: {},
      create: { filmTitle, showDate: date, showTime: time, price: 25000 }
    });

    for (const code of seatCodes) {
      await prisma.seat.upsert({
        where: { showId_code: { showId: show.id, code } },
        update: {},
        create: {
          showId: show.id,
          code,
          status: code === "A1" && time === "11:05" ? SeatStatus.BOOKED : SeatStatus.AVAILABLE
        }
      });
    }
  }
  console.log("Seed CinemaKu selesai.");
}

main()
  .catch((error) => { console.error(error); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
