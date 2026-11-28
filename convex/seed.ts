import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { toUtcDateString } from "../src/domain/dates";
import type { ListingCategory, ListingCondition } from "../src/domain/types";
import { recordAuditLog } from "./audit/seam";

export const SEED_EXTERNAL_ID_PREFIX = "seed:";

const SEED_IMAGE_WIDTH = 1200;
const SEED_IMAGE_HEIGHT = 800;

interface SeedUserFixture {
  key: string;
  externalId: string;
  email: string;
  displayName: string;
  trustedLender: boolean;
}

interface SeedListingFixture {
  key: string;
  lenderKey: string;
  name: string;
  category: ListingCategory;
  condition: ListingCondition;
  description: string;
  imageUrl: string;
}

const SEED_USERS: ReadonlyArray<SeedUserFixture> = [
  {
    key: "maya",
    externalId: `${SEED_EXTERNAL_ID_PREFIX}lender-maya`,
    email: "maya.patel@seed.lendloop.example",
    displayName: "Maya Patel",
    trustedLender: true,
  },
  {
    key: "david",
    externalId: `${SEED_EXTERNAL_ID_PREFIX}lender-david`,
    email: "david.morales@seed.lendloop.example",
    displayName: "David Morales",
    trustedLender: false,
  },
  {
    key: "priya",
    externalId: `${SEED_EXTERNAL_ID_PREFIX}lender-priya`,
    email: "priya.nair@seed.lendloop.example",
    displayName: "Priya Nair",
    trustedLender: true,
  },
  {
    key: "sam",
    externalId: `${SEED_EXTERNAL_ID_PREFIX}borrower-sam`,
    email: "sam.chen@seed.lendloop.example",
    displayName: "Sam Chen",
    trustedLender: false,
  },
];

const UNSPLASH_PARAMS = `auto=format&fit=crop&w=${SEED_IMAGE_WIDTH}&h=${SEED_IMAGE_HEIGHT}&q=80&fm=webp`;

export const SEED_LISTINGS: ReadonlyArray<SeedListingFixture> = [
  {
    key: "cordless-drill",
    lenderKey: "maya",
    name: "Cordless Hammer Drill & Driver Kit",
    category: "power_tools",
    condition: "like_new",
    description:
      "20V brushless hammer drill with two charged batteries, fast charger, and a 30-piece driver and masonry bit case. Great for shelving, deck screws, or hanging heavy frames.",
    imageUrl: `https://images.unsplash.com/photo-1622044939413-0b829c342434?${UNSPLASH_PARAMS}`,
  },
  {
    key: "circular-saw",
    lenderKey: "david",
    name: 'Circular Saw 7-1/4" with Rip Guide',
    category: "power_tools",
    condition: "good",
    description:
      "15-amp corded circular saw fitted with a clean 24-tooth carbide framing blade, parallel rip guide, and safety glasses. Ideal for plywood sheets and lumber cuts.",
    imageUrl: `https://images.unsplash.com/photo-1693039237679-ba5399bc082a?${UNSPLASH_PARAMS}`,
  },
  {
    key: "pressure-washer",
    lenderKey: "maya",
    name: "Electric Pressure Washer (2000 PSI)",
    category: "cleaning",
    condition: "like_new",
    description:
      "Compact electric pressure washer with 25 ft hose, 15/25/40-degree quick-connect nozzles, and foam cannon attachment. Connects to any standard garden hose for driveways and patios.",
    imageUrl: `https://images.unsplash.com/photo-1762933855598-273a51b47649?${UNSPLASH_PARAMS}`,
  },
  {
    key: "hedge-trimmer",
    lenderKey: "priya",
    name: "20V Cordless Hedge Trimmer",
    category: "garden",
    condition: "good",
    description:
      "22-inch dual-action steel blade hedge trimmer with battery, charger, and blade sheath. Lightweight and quiet enough for weekend yard shaping.",
    imageUrl: `https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?${UNSPLASH_PARAMS}`,
  },
  {
    key: "camping-tent",
    lenderKey: "david",
    name: "4-Person Dome Camping Tent",
    category: "camping",
    condition: "like_new",
    description:
      "Weatherproof 3-season dome tent with rainfly, aluminum poles, stakes, and footprint tarp. Sets up in under 10 minutes and packs neatly into its carry bag.",
    imageUrl: `https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?${UNSPLASH_PARAMS}`,
  },
  {
    key: "stand-mixer",
    lenderKey: "priya",
    name: "Stand Mixer with Dough Hook & Whisk",
    category: "kitchen",
    condition: "new",
    description:
      "5-quart tilt-head stand mixer with stainless bowl, flat beater, wire whisk, and spiral dough hook. Perfect for holiday baking or homemade pizza dough.",
    imageUrl: `https://images.unsplash.com/photo-1594223274512-ad4803739b7c?${UNSPLASH_PARAMS}`,
  },
  {
    key: "socket-set",
    lenderKey: "maya",
    name: "148-Piece Mechanics Socket & Wrench Set",
    category: "hand_tools",
    condition: "good",
    description:
      "Complete SAE and metric socket set with 1/4, 3/8, and 1/2-inch ratchets, extension bars, hex keys, and combination wrenches in a latched blow-molded case.",
    imageUrl: `https://images.unsplash.com/photo-1640682841767-cdfce3aea6e0?${UNSPLASH_PARAMS}`,
  },
  {
    key: "obd-scanner",
    lenderKey: "david",
    name: "OBD-II Diagnostic Scanner & Jump Starter",
    category: "automotive",
    condition: "like_new",
    description:
      "Plug-and-play OBD-II code reader for checking engine lights plus a portable lithium jump-starter pack with smart clamps. Kept charged and ready in a zippered pouch.",
    imageUrl: `https://images.unsplash.com/photo-1613206485381-b028e578e791?${UNSPLASH_PARAMS}`,
  },
  {
    key: "carpet-cleaner",
    lenderKey: "priya",
    name: "Upright Carpet & Upholstery Cleaner",
    category: "cleaning",
    condition: "fair",
    description:
      "Deep-cleaning upright carpet extractor with dual clean/dirty water tanks and an upholstery hose attachment. Shows minor scuffs on the housing but suction is strong.",
    imageUrl: `https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?${UNSPLASH_PARAMS}`,
  },
  {
    key: "step-ladder",
    lenderKey: "maya",
    name: "Fiberglass 6-Foot Step Ladder",
    category: "other",
    condition: "good",
    description:
      "Type IA 300 lb-rated non-conductive fiberglass step ladder with a magnetic top tray for screws and paint cans. Great for ceiling fixtures, gutters, and painting.",
    imageUrl: `https://images.unsplash.com/photo-1544436530-ec6e298e9b0f?${UNSPLASH_PARAMS}`,
  },
];

function assertNotProduction(): void {
  if ((process.env.APP_ENV ?? "").trim().toLowerCase() === "prod") {
    throw new Error("Database seeding is disabled when APP_ENV=prod.");
  }
}

function offsetUtcDate(base: Date, offsetDays: number): string {
  const shifted = new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + offsetDays),
  );
  return toUtcDateString(shifted);
}

const uploadedSeedImageValidator = v.object({
  key: v.string(),
  storageId: v.id("_storage"),
  contentType: v.string(),
  sizeBytes: v.number(),
  width: v.number(),
  height: v.number(),
});

interface SeedSummary {
  status: "seeded" | "already_seeded";
  users: number;
  listings: number;
  imagesStored: number;
  loans: number;
  auditLogs: number;
}

const seedSummaryValidator = v.object({
  status: v.union(v.literal("seeded"), v.literal("already_seeded")),
  users: v.number(),
  listings: v.number(),
  imagesStored: v.number(),
  loans: v.number(),
  auditLogs: v.number(),
});

export const getSeedStatus = internalQuery({
  args: {},
  returns: v.object({
    alreadySeeded: v.boolean(),
    seedUserCount: v.number(),
  }),
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const seedUsers = users.filter((u) => u.externalId.startsWith(SEED_EXTERNAL_ID_PREFIX));
    return {
      alreadySeeded: seedUsers.length > 0,
      seedUserCount: seedUsers.length,
    };
  },
});

/**
 * Deletes ONLY records created by `seedDatabase` (scoped to users whose `externalId`
 * starts with `seed:`), preserving any real Clerk Users and their Listings/Loans.
 */
export const clearSeedData = internalMutation({
  args: {},
  returns: v.object({
    deletedUsers: v.number(),
    deletedListings: v.number(),
    deletedImages: v.number(),
    deletedLoans: v.number(),
    deletedAuditLogs: v.number(),
  }),
  handler: async (ctx) => {
    assertNotProduction();

    const allUsers = await ctx.db.query("users").collect();
    const seedUsers = allUsers.filter((u) => u.externalId.startsWith(SEED_EXTERNAL_ID_PREFIX));

    if (seedUsers.length === 0) {
      return {
        deletedUsers: 0,
        deletedListings: 0,
        deletedImages: 0,
        deletedLoans: 0,
        deletedAuditLogs: 0,
      };
    }

    const seedUserIds = new Set<Id<"users">>(seedUsers.map((u) => u._id));
    const seedListingIds = new Set<string>();
    const seedLoanIds = new Set<string>();
    const deletedStorageIds = new Set<Id<"_storage">>();

    let deletedListings = 0;
    let deletedImages = 0;
    let deletedLoans = 0;
    let deletedAuditLogs = 0;

    // 1. Delete seed Listings and their attached `_storage` blobs
    for (const user of seedUsers) {
      const userListings = await ctx.db
        .query("listings")
        .withIndex("by_lender_archived", (q) => q.eq("lenderId", user._id))
        .collect();

      for (const listing of userListings) {
        seedListingIds.add(listing._id);
        for (const storageId of listing.imageIds ?? []) {
          const uploadRecord = await ctx.db
            .query("listingImageUploads")
            .withIndex("by_storage_id", (q) => q.eq("storageId", storageId))
            .unique();
          await ctx.storage.delete(storageId);
          deletedStorageIds.add(storageId);
          if (uploadRecord) {
            await ctx.db.delete(uploadRecord._id);
          }
          deletedImages += 1;
        }
        await ctx.db.delete(listing._id);
        deletedListings += 1;
      }

      // Clean up any remaining upload tracking rows owned by seed users
      for (const status of ["pending", "attached"] as const) {
        const uploads = await ctx.db
          .query("listingImageUploads")
          .withIndex("by_uploader_status", (q) => q.eq("uploaderId", user._id).eq("status", status))
          .collect();
        for (const upload of uploads) {
          if (!deletedStorageIds.has(upload.storageId)) {
            await ctx.storage.delete(upload.storageId);
            deletedStorageIds.add(upload.storageId);
            deletedImages += 1;
          }
          await ctx.db.delete(upload._id);
        }
      }
    }

    // 2. Delete Loans involving any seed user (and any linked automationActivities)
    const allLoans = await ctx.db.query("loans").collect();
    for (const loan of allLoans) {
      if (
        seedUserIds.has(loan.lenderId) ||
        seedUserIds.has(loan.borrowerId) ||
        seedListingIds.has(loan.listingId)
      ) {
        seedLoanIds.add(loan._id);
        const activities = await ctx.db
          .query("automationActivities")
          .withIndex("by_loan_created", (q) => q.eq("loanId", loan._id))
          .collect();
        for (const activity of activities) {
          await ctx.db.delete(activity._id);
        }
        await ctx.db.delete(loan._id);
        deletedLoans += 1;
      }
    }

    // 3. Delete Audit Logs belonging to seed entities
    const allAuditLogs = await ctx.db.query("auditLogs").collect();
    const seedUserIdStrings = new Set<string>(seedUsers.map((u) => u._id));
    for (const log of allAuditLogs) {
      const actorIsSeed = log.actorId !== undefined && seedUserIds.has(log.actorId);
      const targetIsSeed =
        seedUserIdStrings.has(log.targetId) ||
        seedListingIds.has(log.targetId) ||
        seedLoanIds.has(log.targetId);
      if (actorIsSeed || targetIsSeed) {
        await ctx.db.delete(log._id);
        deletedAuditLogs += 1;
      }
    }

    // 4. Delete seed Users
    for (const user of seedUsers) {
      await ctx.db.delete(user._id);
    }

    return {
      deletedUsers: seedUsers.length,
      deletedListings,
      deletedImages,
      deletedLoans,
      deletedAuditLogs,
    };
  },
});

export const applySeedData = internalMutation({
  args: {
    uploadedImages: v.array(uploadedSeedImageValidator),
  },
  returns: seedSummaryValidator,
  handler: async (ctx, args) => {
    assertNotProduction();

    const now = Date.now();
    const today = new Date(now);
    const imageByKey = new Map(args.uploadedImages.map((img) => [img.key, img]));

    // 1. Insert synthetic demo Users
    const userIdByKey = new Map<string, Id<"users">>();
    for (let i = 0; i < SEED_USERS.length; i += 1) {
      const fixture = SEED_USERS[i];
      const createdAt = now - (SEED_USERS.length - i) * 86_400_000;
      const userId = await ctx.db.insert("users", {
        externalId: fixture.externalId,
        email: fixture.email,
        displayName: fixture.displayName,
        role: "user",
        trustedLender: fixture.trustedLender,
        createdAt,
        updatedAt: createdAt,
      });
      userIdByKey.set(fixture.key, userId);
    }

    // 2. Insert 10 Listings + attached listingImageUploads + Audit Logs
    const listingIdByKey = new Map<string, Id<"listings">>();
    let imagesStored = 0;
    let auditLogs = 0;

    for (let i = 0; i < SEED_LISTINGS.length; i += 1) {
      const fixture = SEED_LISTINGS[i];
      const lenderId = userIdByKey.get(fixture.lenderKey);
      if (!lenderId) {
        throw new Error(`Missing seed lender key: ${fixture.lenderKey}`);
      }

      const uploaded = imageByKey.get(fixture.key);
      const imageIds = uploaded ? [uploaded.storageId] : [];
      const createdAt = now - (SEED_LISTINGS.length - i) * 3_600_000;

      const listingId = await ctx.db.insert("listings", {
        lenderId,
        name: fixture.name,
        category: fixture.category,
        condition: fixture.condition,
        description: fixture.description,
        imageIds,
        createdAt,
        updatedAt: createdAt,
      });
      listingIdByKey.set(fixture.key, listingId);

      if (uploaded) {
        await ctx.db.insert("listingImageUploads", {
          storageId: uploaded.storageId,
          uploaderId: lenderId,
          listingId,
          status: "attached",
          contentType: uploaded.contentType,
          sizeBytes: uploaded.sizeBytes,
          width: uploaded.width,
          height: uploaded.height,
          createdAt,
        });
        imagesStored += 1;
      }

      await recordAuditLog(ctx, {
        actorId: lenderId,
        actorRole: "user",
        action: "listing.created",
        targetType: "listing",
        targetId: listingId,
        metadata: {
          category: fixture.category,
          condition: fixture.condition,
          imageCount: imageIds.length,
          seeded: true,
        },
      });
      auditLogs += 1;
    }

    // 3. Insert 4 sample Loans across key lifecycle states using relative UTC dates
    const mayaId = userIdByKey.get("maya")!;
    const davidId = userIdByKey.get("david")!;
    const priyaId = userIdByKey.get("priya")!;
    const samId = userIdByKey.get("sam")!;

    const tentId = listingIdByKey.get("camping-tent")!;
    const drillId = listingIdByKey.get("cordless-drill")!;
    const washerId = listingIdByKey.get("pressure-washer")!;
    const mixerId = listingIdByKey.get("stand-mixer")!;

    // Loan 1: Currently active approved loan (makes 4-Person Dome Camping Tent "Currently Borrowed")
    const activeLoanId = await ctx.db.insert("loans", {
      listingId: tentId,
      lenderId: davidId,
      borrowerId: samId,
      startDate: offsetUtcDate(today, -1),
      endDate: offsetUtcDate(today, 3),
      status: "approved",
      note: "Weekend camping trip at the state park — will dry and air out before returning.",
      createdAt: now - 3 * 86_400_000,
      updatedAt: now - 2 * 86_400_000,
    });
    await recordAuditLog(ctx, {
      actorId: davidId,
      actorRole: "user",
      action: "loan.approved",
      targetType: "loan",
      targetId: activeLoanId,
      metadata: { listingId: tentId, seeded: true },
    });
    auditLogs += 1;

    // Loan 2: Upcoming approved loan (does not block today's Availability)
    const upcomingLoanId = await ctx.db.insert("loans", {
      listingId: drillId,
      lenderId: mayaId,
      borrowerId: samId,
      startDate: offsetUtcDate(today, 5),
      endDate: offsetUtcDate(today, 7),
      status: "approved",
      note: "Hanging floating shelves in the living room next weekend.",
      createdAt: now - 2 * 86_400_000,
      updatedAt: now - 86_400_000,
    });
    await recordAuditLog(ctx, {
      actorId: mayaId,
      actorRole: "user",
      action: "loan.approved",
      targetType: "loan",
      targetId: upcomingLoanId,
      metadata: { listingId: drillId, seeded: true },
    });
    auditLogs += 1;

    // Loan 3: Pending borrow request
    const pendingLoanId = await ctx.db.insert("loans", {
      listingId: washerId,
      lenderId: mayaId,
      borrowerId: priyaId,
      startDate: offsetUtcDate(today, 2),
      endDate: offsetUtcDate(today, 4),
      status: "pending",
      note: "Hoping to wash the back patio pavers before family visits.",
      createdAt: now - 6 * 3_600_000,
      updatedAt: now - 6 * 3_600_000,
    });
    await recordAuditLog(ctx, {
      actorId: priyaId,
      actorRole: "user",
      action: "loan.requested",
      targetType: "loan",
      targetId: pendingLoanId,
      metadata: { listingId: washerId, seeded: true },
    });
    auditLogs += 1;

    // Loan 4: Returned historical loan
    const returnedLoanId = await ctx.db.insert("loans", {
      listingId: mixerId,
      lenderId: priyaId,
      borrowerId: samId,
      startDate: offsetUtcDate(today, -10),
      endDate: offsetUtcDate(today, -7),
      status: "returned",
      note: "Baking sourdough loaves for the neighborhood block party.",
      returnedAt: now - 7 * 86_400_000,
      createdAt: now - 12 * 86_400_000,
      updatedAt: now - 7 * 86_400_000,
    });
    await recordAuditLog(ctx, {
      actorId: priyaId,
      actorRole: "user",
      action: "loan.returned",
      targetType: "loan",
      targetId: returnedLoanId,
      metadata: { listingId: mixerId, seeded: true },
    });
    auditLogs += 1;

    return {
      status: "seeded" as const,
      users: SEED_USERS.length,
      listings: SEED_LISTINGS.length,
      imagesStored,
      loans: 4,
      auditLogs,
    };
  },
});

/**
 * Idempotent database seed entry point.
 * Run locally or against a dev Convex deployment via:
 *   `npx convex run seed:seedDatabase` (or `pnpm seed`)
 * Pass `{ reset: true }` (or run `pnpm seed:reset`) to cleanly replace existing seed data.
 */
export const seedDatabase = internalAction({
  args: {
    reset: v.optional(v.boolean()),
    skipImages: v.optional(v.boolean()),
  },
  returns: seedSummaryValidator,
  handler: async (ctx, args): Promise<SeedSummary> => {
    assertNotProduction();

    const status: { alreadySeeded: boolean; seedUserCount: number } = await ctx.runQuery(
      internal.seed.getSeedStatus,
      {},
    );
    if (status.alreadySeeded && !args.reset) {
      return {
        status: "already_seeded" as const,
        users: status.seedUserCount,
        listings: 0,
        imagesStored: 0,
        loans: 0,
        auditLogs: 0,
      };
    }

    if (args.reset) {
      await ctx.runMutation(internal.seed.clearSeedData, {});
    }

    const uploadedImages: Array<{
      key: string;
      storageId: Id<"_storage">;
      contentType: string;
      sizeBytes: number;
      width: number;
      height: number;
    }> = [];

    if (!args.skipImages) {
      for (const fixture of SEED_LISTINGS) {
        const response = await fetch(fixture.imageUrl);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch seed image for "${fixture.name}" (${response.status} ${response.statusText}).`,
          );
        }
        const contentType = (response.headers.get("content-type") ?? "image/webp")
          .split(";")[0]
          .trim()
          .toLowerCase();
        const arrayBuffer = await response.arrayBuffer();
        const blob = new Blob([arrayBuffer], { type: contentType });
        const storageId = await ctx.storage.store(blob);

        uploadedImages.push({
          key: fixture.key,
          storageId,
          contentType,
          sizeBytes: arrayBuffer.byteLength,
          width: SEED_IMAGE_WIDTH,
          height: SEED_IMAGE_HEIGHT,
        });
      }
    }

    return await ctx.runMutation(internal.seed.applySeedData, {
      uploadedImages,
    });
  },
});

/**
 * Zero-argument reset wrapper so `pnpm seed:reset` works uniformly across all shells.
 */
export const resetSeedDatabase = internalAction({
  args: {},
  returns: seedSummaryValidator,
  handler: async (
    ctx,
  ): Promise<{
    status: "seeded" | "already_seeded";
    users: number;
    listings: number;
    imagesStored: number;
    loans: number;
    auditLogs: number;
  }> => {
    return await ctx.runAction(internal.seed.seedDatabase, { reset: true });
  },
});
