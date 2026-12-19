import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import {
  mockAllNews,
  mockColumnists,
  mockPhotoGalleries,
  mockVideoNews,
  mockCondolences,
  mockPharmacies,
  mockTouristPlaces,
  mockAdBanners,
} from "../src/lib/mock-data";

async function main() {
  if (!prisma) {
    throw new Error("DATABASE_URL tanımlı değil. Lütfen .env.local dosyasına Supabase DATABASE_URL değerini ekleyin.");
  }

  console.log("Midyat Muhabir veritabanı seed işlemi başlatılıyor...");

  const defaultPassword = process.env.SEED_ADMIN_PASSWORD || "MidyatMuhabir2026!";
  const passwordHash = bcrypt.hashSync(defaultPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@midyatmuhabir.com" },
    update: { name: "Midyat Muhabir Yazı İşleri", role: "ADMIN" },
    create: {
      email: "admin@midyatmuhabir.com",
      name: "Midyat Muhabir Yazı İşleri",
      passwordHash,
      role: "ADMIN",
    },
  });

  for (const item of mockAllNews) {
    await prisma.news.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        title: item.title,
        slug: item.slug,
        summary: item.summary,
        content: item.content,
        imageUrl: item.imageUrl,
        category: item.category,
        categorySlug: item.categorySlug,
        headlineType: item.headlineType,
        displayOrder: item.order ?? 0,
        agency: item.agency || "Özel Haber",
        authorName: item.author?.name || "Midyat Muhabir Masası",
        authorId: admin.id,
        tags: item.tags,
        views: item.views,
        isPublished: item.isPublished,
        publishedAt: new Date(item.createdAt),
      },
    });
  }

  for (const c of mockColumnists) {
    const columnist = await prisma.columnist.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        name: c.name,
        slug: c.slug,
        columnName: c.title,
        roleTitle: c.newspaperRole,
        avatarUrl: c.avatarUrl,
        bio: c.bio,
      },
    });

    for (const col of c.columns) {
      await prisma.columnArticle.upsert({
        where: { slug: col.slug },
        update: {},
        create: {
          columnistId: columnist.id,
          title: col.title,
          slug: col.slug,
          summary: col.summary,
          content: col.content,
          views: col.views,
          publishedAt: new Date(col.createdAt),
        },
      });
    }
  }

  for (const g of mockPhotoGalleries) {
    const gallery = await prisma.photoGallery.upsert({
      where: { slug: g.slug },
      update: {},
      create: {
        title: g.title,
        slug: g.slug,
        description: g.description,
        coverImage: g.coverImage,
        category: g.category,
        views: g.views,
      },
    });

    const existingPhotos = await prisma.galleryPhoto.count({
      where: { galleryId: gallery.id },
    });

    if (existingPhotos === 0) {
      await prisma.galleryPhoto.createMany({
        data: g.photos.map((p, idx) => ({
          galleryId: gallery.id,
          imageUrl: p.url,
          caption: p.caption,
          sortOrder: idx + 1,
        })),
      });
    }
  }

  for (const v of mockVideoNews) {
    await prisma.videoNews.upsert({
      where: { slug: v.slug },
      update: {},
      create: {
        title: v.title,
        slug: v.slug,
        summary: v.summary,
        thumbnailUrl: v.thumbnailUrl,
        videoUrl: v.videoUrl,
        duration: v.duration,
        category: v.category,
        views: v.views,
      },
    });
  }

  const existingCondolences = await prisma.condolence.count();
  if (existingCondolences === 0) {
    await prisma.condolence.createMany({
      data: mockCondolences.map((notice) => ({
        deceasedName: notice.deceasedName,
        dateOfDeath: new Date(notice.dateOfDeath),
        funeralTime: notice.funeralTime,
        funeralAddress: notice.funeralAddress,
        condolenceAddress: notice.condolenceAddress,
        contactName: notice.contactName,
        contactPhone: notice.contactPhone,
        notes: notice.notes,
      })),
    });
  }

  const existingPharmacies = await prisma.pharmacy.count();
  if (existingPharmacies === 0) {
    await prisma.pharmacy.createMany({
      data: mockPharmacies.map((ph) => ({
        name: ph.name,
        address: ph.address,
        phone: ph.phone,
        latitude: ph.latitude,
        longitude: ph.longitude,
        isDuty: ph.isDuty,
        dutyDate: new Date(ph.dutyDate),
      })),
    });
  }

  for (const place of mockTouristPlaces) {
    await prisma.touristPlace.upsert({
      where: { slug: place.slug },
      update: {},
      create: {
        name: place.name,
        slug: place.slug,
        history: place.history,
        description: place.description,
        openingHours: place.openingHours,
        admissionFee: place.admissionFee,
        address: place.address,
        latitude: place.latitude,
        longitude: place.longitude,
        images: place.images,
        category: place.category,
      },
    });
  }

  const existingAds = await prisma.adBanner.count();
  if (existingAds === 0) {
    await prisma.adBanner.createMany({
      data: mockAdBanners.map((ad) => ({
        title: ad.title,
        placement: ad.placement,
        imageUrl: ad.imageUrl,
        targetUrl: ad.targetUrl,
        altText: ad.altText,
        dimensions: ad.dimensions,
        isActive: ad.isActive,
      })),
    });
  }

  console.log("Midyat Muhabir seed işlemi başarıyla tamamlandı!");
}

main()
  .catch((err) => {
    console.error("Seed hatası:", err);
    process.exit(1);
  })
  .finally(async () => {
    if (prisma) {
      await prisma.$disconnect();
    }
  });
