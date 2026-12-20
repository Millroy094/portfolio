import dynamoose from "dynamoose";

import type { Item } from "dynamoose/dist/Item.js";
import type { SchemaDefinition } from "dynamoose/dist/Schema.js";

if (process.env.DYNAMODB_ENDPOINT) {
  dynamoose.aws.ddb.set(
    new dynamoose.aws.ddb.DynamoDB({
      region: process.env.AWS_REGION ?? "eu-west-2",
      endpoint: process.env.DYNAMODB_ENDPOINT,
    }),
  );
}

export const PROFILE_ID = "profile";

const objectList = (schema: SchemaDefinition) => ({
  type: Array,
  schema: [{ type: Object, schema }],
});

const ProfileSchema = new dynamoose.Schema(
  {
    id: { type: String, hashKey: true },
    fullName: { type: String, required: true },
    punchLine: String,
    avatarKey: String,
    linkedIn: String,
    github: String,
    stackOverflow: String,
    medium: String,
    resume: String,
    aboutMe: String,
    seoTitle: { type: String, required: true },
    seoDescription: { type: String, required: true },
    skills: { type: Array, schema: [String] },
    roles: { type: Array, schema: [String] },
    badges: objectList({ key: { type: String, required: true }, label: { type: String, required: true } }),
    experiences: objectList({
      organization: { type: String, required: true },
      title: { type: String, required: true },
      year: { type: Number, required: true },
    }),
    education: objectList({
      institute: { type: String, required: true },
      qualification: { type: String, required: true },
      year: { type: Number, required: true },
    }),
    projects: objectList({
      name: { type: String, required: true },
      description: String,
      url: String,
    }),
    mediumPosts: objectList({
      title: { type: String, required: true },
      link: { type: String, required: true },
      description: String,
      imageUrl: String,
      publishedAt: String,
    }),
    visibility: {
      type: Object,
      schema: {
        roles: Boolean,
        badges: Boolean,
        aboutMe: Boolean,
        experiences: Boolean,
        education: Boolean,
        projects: Boolean,
        skills: Boolean,
        posts: Boolean,
      },
    },
  },
  { timestamps: { updatedAt: "updatedAt" } },
);

export interface ProfileDocument extends Item {
  id: string;
  fullName: string;
  punchLine?: string;
  avatarKey?: string;
  linkedIn?: string;
  github?: string;
  stackOverflow?: string;
  medium?: string;
  resume?: string;
  aboutMe?: string;
  seoTitle: string;
  seoDescription: string;
  skills?: string[];
  roles?: string[];
  badges?: { key: string; label: string }[];
  experiences?: { organization: string; title: string; year: number }[];
  education?: { institute: string; qualification: string; year: number }[];
  projects?: { name: string; description?: string; url?: string }[];
  mediumPosts?: {
    title: string;
    link: string;
    description?: string;
    imageUrl?: string;
    publishedAt?: string;
  }[];
  visibility?: Partial<Record<VisibilityKey, boolean>>;
  updatedAt?: Date;
}

export const VISIBILITY_KEYS = [
  "roles",
  "badges",
  "aboutMe",
  "experiences",
  "education",
  "projects",
  "skills",
  "posts",
] as const;

export type VisibilityKey = (typeof VISIBILITY_KEYS)[number];

// The table is owned by Terraform, so never let Dynamoose create or alter it.
export const Profile = dynamoose.model<ProfileDocument>(
  process.env.PROFILE_TABLE ?? "portfolio-profile",
  ProfileSchema,
  { create: false, update: false, waitForActive: false },
);
