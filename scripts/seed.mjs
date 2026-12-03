import mongoose from "mongoose";

const samples = [
  ["Pip Thistlequill", "6", false, "Plant science", "Observation", "Windowsill sprout journal", "Compared how light exposure affected bean sprout growth over two weeks."],
  ["Wren Cloudwhistle", "7", false, "Earth science", "Data visualization", "Rain gauge comparison", "Compared homemade gauges with different openings and charted the readings."],
  ["Moss Pebblewhisk", "8", true, "Environmental science", "Experimental design", "Mapping schoolyard shade", "Recorded temperatures across surfaces and compared shaded and sunny sites."],
  ["Lumi Starspindle", "9", false, "Computer science", "Python", "Library shelf finder", "Built a small search tool using a fictional catalogue and tested common spelling mistakes."],
  ["Tansy Flintflutter", "10", true, "Physics", "Data analysis", "Paper bridge load test", "Compared folded beam shapes using equal amounts of paper and repeated load measurements."],
  ["Bram Moonbristle", "11", false, "Chemistry", "Lab documentation", "Cabbage indicator chart", "Documented colour changes in a red cabbage indicator across household samples."],
  ["Ione Driftquartz", "12", true, "Astronomy", "Image analysis", "Tracking lunar shadows", "Estimated the lengths of lunar shadows from public-domain images and compared measurements."],
  ["Fern Glimmerknoll", "9", false, "Mathematics", "Simulation", "Queue models for a school fair", "Simulated service times to compare one shared queue with separate queues."],
  ["Nori Copperpetal", "11", false, "Design", "Prototyping", "Tactile map symbols", "Built raised map symbols and compared their legibility using a simple identification task."],
];

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--remove")) throw new Error("Usage: node scripts/seed.mjs [--remove]");
if (!process.env.MONGODB_URI?.trim()) throw new Error("Set MONGODB_URI before running the seed script.");
await mongoose.connect(process.env.MONGODB_URI);

try {
  const profiles = mongoose.connection.collection("profiles");
  if (args[0] === "--remove") {
    const result = await profiles.deleteMany({ seeded: true });
    console.log(`Removed ${result.deletedCount} seeded profiles.`);
  } else {
    await profiles.createIndex({ slug: 1 }, { name: "slug_unique_sparse", unique: true, sparse: true });
    let skipped = 0;
    for (const [name, gradeLevel, isResearcher, subject, skill, title, description] of samples) {
      const slug = "sample-" + name.toLowerCase().replaceAll(" ", "-");
      try {
        await profiles.updateOne({ slug, seeded: true }, {
          $set: {
            name, gradeLevel, isResearcher, headline: `Fictional sample · ${subject}`,
            subjects: [subject], skills: [skill], projects: [{ title, description }],
            consent: true, published: true, privacy: { hideSchool: true, hideEmail: true },
            updatedAt: new Date(),
          },
          $setOnInsert: { slug, seeded: true, createdAt: new Date() },
        }, { upsert: true });
      } catch (error) {
        if (error?.code !== 11000 || !error.keyPattern?.slug) throw error;
        skipped++;
        console.warn(`Skipped existing slug: ${slug}`);
      }
    }
    console.log(`Seeded or updated ${samples.length - skipped} fictional profiles.`);
  }
} finally {
  await mongoose.disconnect();
}
