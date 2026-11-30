import { PrismaClient, Role, RoomStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding database Kos App...");

  // 1. Akun Pemilik (Owner)
  const owner = await prisma.user.upsert({
    where: { email: "owner@kosapp.com" },
    update: {},
    create: {
      email: "owner@kosapp.com",
      name: "Bapak H. Sukses (Pemilik Kos)",
      phone: "+6281234567890",
      role: Role.OWNER,
    },
  });
  console.log(`✓ Owner dibuat: ${owner.name} (${owner.email})`);

  // 2. Akun Penyewa Contoh (Tenant)
  const tenant = await prisma.user.upsert({
    where: { email: "budi@student.ac.id" },
    update: {},
    create: {
      email: "budi@student.ac.id",
      name: "Budi Santoso",
      phone: "+6289876543210",
      role: Role.TENANT,
    },
  });
  console.log(`✓ Penyewa contoh dibuat: ${tenant.name} (${tenant.email})`);

  // 3. Data Kamar Percontohan
  const roomsData = [
    {
      number: "101",
      name: "Kamar Deluxe 101 (Lantai 1)",
      floor: 1,
      sizeM2: 16.5,
      description: "Kamar luas di lantai 1 dengan pencahayaan alami, dekat lobby utama dan dapur bersama.",
      status: RoomStatus.AVAILABLE,
      depositAmount: 500000,
      facilities: ["AC Dingin", "WiFi 100 Mbps", "Kamar Mandi Dalam", "Kasur Springbed Queen", "Lemari 2 Pintu", "Meja Belajar"],
      pricings: [
        { durationMonths: 1, pricePerMonth: 1200000 },
        { durationMonths: 3, pricePerMonth: 1150000 },
        { durationMonths: 6, pricePerMonth: 1100000 },
        { durationMonths: 12, pricePerMonth: 1000000 },
      ],
      rules: ["Dilarang merokok di dalam kamar", "Tamu lawan jenis dilarang menginap", "Jam tenang pukul 22.00 - 06.00 WIB"],
      photos: [
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      number: "201",
      name: "Kamar Standard 201 (Lantai 2)",
      floor: 2,
      sizeM2: 12.0,
      description: "Kamar nyaman di lantai 2 dengan pemandangan taman luar dan suasana tenang untuk belajar.",
      status: RoomStatus.AVAILABLE,
      depositAmount: 400000,
      facilities: ["AC", "WiFi 100 Mbps", "Kamar Mandi Luar Bersih", "Kasur Single", "Meja Kerja"],
      pricings: [
        { durationMonths: 1, pricePerMonth: 850000 },
        { durationMonths: 3, pricePerMonth: 800000 },
        { durationMonths: 6, pricePerMonth: 750000 },
        { durationMonths: 12, pricePerMonth: 700000 },
      ],
      rules: ["Dilarang membawa hewan peliharaan", "Hemat pemakaian listrik"],
      photos: [
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80"
      ]
    }
  ];

  for (const r of roomsData) {
    const room = await prisma.room.upsert({
      where: { number: r.number },
      update: {},
      create: {
        number: r.number,
        name: r.name,
        floor: r.floor,
        sizeM2: r.sizeM2,
        description: r.description,
        status: r.status,
        depositAmount: r.depositAmount,
        facilities: {
          create: r.facilities.map((name) => ({ name })),
        },
        pricings: {
          create: r.pricings.map((p) => ({
            durationMonths: p.durationMonths,
            pricePerMonth: p.pricePerMonth,
          })),
        },
        houseRules: {
          create: r.rules.map((rule) => ({ rule })),
        },
        photos: {
          create: r.photos.map((url, index) => ({ url, order: index })),
        },
      },
    });
    console.log(`✓ Kamar percontohan dibuat: ${room.name} (No. ${room.number})`);
  }

  console.log("✨ Seeding selesai!");
}

main()
  .catch((e) => {
    console.error("Error seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
