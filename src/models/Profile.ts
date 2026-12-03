import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { gradeLevels } from "@/lib/profile";

const project = new Schema({ title: String, link: String, description: String }, { _id: false });
const schema = new Schema({
  // Owned profiles share the user's ObjectId. Seeded profiles have no user.
  slug: { type: String },
  legacySlug: { type: String, unique: true, sparse: true },
  email: { type: String, required: function () { return !this.seeded; } },
  seeded: { type: Boolean, default: false },
  consent: { type: Boolean, default: false }, published: { type: Boolean, default: false },
  isResearcher: { type: Boolean, default: false },
  name: String, school: String, grade: String, headline: String, about: String,
  gradeLevel: { type: String, enum: gradeLevels, default: "Other" },
  skills: [String], subjects: [String], projects: [project], links: [String],
  privacy: { hideSchool: { type: Boolean, default: true }, hideEmail: { type: Boolean, default: true } },
}, { timestamps: true });

schema.index({ slug: 1 }, { name: "slug_unique_sparse", unique: true, sparse: true });

type RecordType = InferSchemaType<typeof schema>;
export const Profile = (models.Profile as Model<RecordType> | undefined) ?? model("Profile", schema);
