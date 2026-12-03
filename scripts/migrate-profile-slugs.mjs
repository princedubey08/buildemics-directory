import mongoose from "mongoose";
import { legacySlugPattern, slugCandidates } from "../src/lib/profile-slug.mjs";

if (!process.env.MONGODB_URI?.trim()) throw new Error("Set MONGODB_URI before running the profile migration.");
await mongoose.connect(process.env.MONGODB_URI);

try {
  const profiles = mongoose.connection.collection("profiles");
  await profiles.createIndex({ legacySlug: 1 }, { unique: true, sparse: true });
  const slugIndex = (await profiles.indexes()).find(index =>
    Object.keys(index.key).length === 1 && index.key.slug === 1 && index.unique && !index.sparse);
  // MongoDB supports both unique sparse and unique non-sparse indexes on the same key.
  await profiles.createIndex({ slug: 1 }, { name: "slug_unique_sparse", unique: true, sparse: true });
  if (slugIndex) await profiles.dropIndex(slugIndex.name);

  let migrated = 0;
  // Private drafts receive their readable slug when they first publish.
  const candidates = profiles.find({ slug: legacySlugPattern, published: true }, { projection: { name: 1, slug: 1 } });
  for await (const profile of candidates) {
    for (const slug of slugCandidates(profile.name)) {
      try {
        const result = await profiles.updateOne({ _id: profile._id, slug: profile.slug }, {
          $set: { slug, legacySlug: profile.slug },
        });
        migrated += result.modifiedCount;
        break;
      } catch (error) {
        if (error?.code !== 11000 || !error.keyPattern?.slug) throw error;
      }
    }
  }
  console.log(`Migrated ${migrated} published profile URLs.`);
} finally {
  await mongoose.disconnect();
}
