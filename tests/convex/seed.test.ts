import { afterEach, describe, expect, it } from "vitest";
import { api, internal } from "../../convex/_generated/api";
import { LISTING_CATEGORIES, LISTING_CONDITIONS } from "../../src/domain/types";
import { createTestBackend } from "./test-helpers";

const ORIGINAL_APP_ENV = process.env.APP_ENV;

afterEach(() => {
  if (ORIGINAL_APP_ENV === undefined) {
    delete process.env.APP_ENV;
  } else {
    process.env.APP_ENV = ORIGINAL_APP_ENV;
  }
});

describe("database seed (convex/seed.ts)", () => {
  it("seeds 4 demo users, 10 listings across all categories & conditions, 4 loans, and audit logs", async () => {
    const t = createTestBackend();

    const result = await t.action(internal.seed.seedDatabase, { skipImages: true });
    expect(result).toEqual({
      status: "seeded",
      users: 4,
      listings: 10,
      imagesStored: 0,
      loans: 4,
      auditLogs: 14,
    });

    // Public unauthenticated landing page shows the 9 listings Available today
    const publicCatalog = await t.query(api.listings.queries.listPublicAvailableListings, {});
    expect(publicCatalog.items).toHaveLength(9);

    // Authenticated user sees all 10 listings (9 Available, 1 Currently Borrowed)
    const viewer = t.withIdentity({
      subject: "clerk_viewer_1",
      email: "viewer@example.com",
      name: "Jordan Viewer",
    });
    await viewer.mutation(api.users.mutations.syncCurrentUser, {});

    const catalog = await viewer.query(api.listings.queries.listCatalogListings, {});
    expect(catalog.items).toHaveLength(10);

    const borrowed = catalog.items.filter((item) => item.availability === "Currently Borrowed");
    const available = catalog.items.filter((item) => item.availability === "Available");
    expect(borrowed).toHaveLength(1);
    expect(borrowed[0]?.name).toBe("4-Person Dome Camping Tent");
    expect(available).toHaveLength(9);

    // Verify all 8 Categories and all 4 Conditions are represented
    const categories = new Set(catalog.items.map((item) => item.category));
    for (const category of LISTING_CATEGORIES) {
      expect(categories.has(category)).toBe(true);
    }
    const conditions = new Set(catalog.items.map((item) => item.condition));
    for (const condition of LISTING_CONDITIONS) {
      expect(conditions.has(condition)).toBe(true);
    }

    // Verify both Trusted Lender and standard Lender badges appear
    expect(catalog.items.some((item) => item.lender.trustedLender)).toBe(true);
    expect(catalog.items.some((item) => !item.lender.trustedLender)).toBe(true);
  });

  it("is idempotent on re-run without reset and preserves non-seed users on scoped reset", async () => {
    const t = createTestBackend();

    // Create a real Clerk user + listing before seeding
    const realUser = t.withIdentity({
      subject: "user_real_clerk_123",
      email: "real.neighbor@example.com",
      name: "Alex Neighbor",
    });
    await realUser.mutation(api.users.mutations.syncCurrentUser, {});
    const { _id: realListingId } = await realUser.mutation(api.listings.mutations.createListing, {
      name: "Personal Torque Wrench",
      category: "hand_tools",
      condition: "like_new",
      description: "My own torque wrench that must survive a seed reset.",
      imageIds: [],
    });

    // First seed
    const first = await t.action(internal.seed.seedDatabase, { skipImages: true });
    expect(first.status).toBe("seeded");

    // Second seed without reset is a safe no-op
    const second = await t.action(internal.seed.seedDatabase, { skipImages: true });
    expect(second.status).toBe("already_seeded");
    expect(second.listings).toBe(0);

    // Reset replaces only seed:* data and preserves the real user and listing
    const reset = await t.action(internal.seed.seedDatabase, {
      reset: true,
      skipImages: true,
    });
    expect(reset.status).toBe("seeded");
    expect(reset.listings).toBe(10);

    const realListing = await realUser.query(api.listings.queries.getListingDetail, {
      listingId: realListingId,
    });
    expect(realListing.name).toBe("Personal Torque Wrench");

    const catalog = await realUser.query(api.listings.queries.listCatalogListings, {});
    // 10 seeded listings + 1 real user listing
    expect(catalog.items).toHaveLength(11);
  });

  it("attaches uploaded WebP blobs in _storage and removes them on clearSeedData", async () => {
    const t = createTestBackend();

    const storageId = await t.run(async (ctx) => {
      return await ctx.storage.store(
        new Blob([new Uint8Array([82, 73, 70, 70])], { type: "image/webp" }),
      );
    });

    const seeded = await t.mutation(internal.seed.applySeedData, {
      uploadedImages: [
        {
          key: "cordless-drill",
          storageId,
          contentType: "image/webp",
          sizeBytes: 4,
          width: 1200,
          height: 800,
        },
      ],
    });
    expect(seeded.imagesStored).toBe(1);

    const uploadRow = await t.run(async (ctx) =>
      ctx.db
        .query("listingImageUploads")
        .withIndex("by_storage_id", (q) => q.eq("storageId", storageId))
        .unique(),
    );
    expect(uploadRow?.status).toBe("attached");

    const cleared = await t.mutation(internal.seed.clearSeedData, {});
    expect(cleared.deletedUsers).toBe(4);
    expect(cleared.deletedListings).toBe(10);
    expect(cleared.deletedImages).toBe(1);
    expect(cleared.deletedLoans).toBe(4);

    const remainingUpload = await t.run(async (ctx) =>
      ctx.db
        .query("listingImageUploads")
        .withIndex("by_storage_id", (q) => q.eq("storageId", storageId))
        .unique(),
    );
    expect(remainingUpload).toBeNull();
  });

  it("refuses to run when APP_ENV=prod", async () => {
    process.env.APP_ENV = "prod";
    const t = createTestBackend();

    await expect(t.action(internal.seed.seedDatabase, { skipImages: true })).rejects.toThrow(
      /APP_ENV=prod/,
    );
    await expect(t.mutation(internal.seed.clearSeedData, {})).rejects.toThrow(/APP_ENV=prod/);
  });
});
