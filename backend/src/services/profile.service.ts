import { VISIBILITY_KEYS, type ProfileDocument } from "../models/profile.model.js";
import { findProfile, replaceProfile, type ProfileData } from "../repositories/profile.repository.js";
import { isAssetKey, signedAssetUrl } from "./asset-storage.js";

import type { ProfileInput } from "../graphql/inputs/profile.input.js";
import type { ProfileType } from "../graphql/types/profile.type.js";
import type { VisibilityType } from "../graphql/types/visibility.type.js";

function toVisibility(stored: ProfileDocument["visibility"]): VisibilityType {
  return Object.fromEntries(
    VISIBILITY_KEYS.map((key) => [key, stored?.[key] ?? true]),
  ) as unknown as VisibilityType;
}

async function toProfile(doc: ProfileDocument): Promise<ProfileType> {
  const [avatarUrl, badges] = await Promise.all([
    signedAssetUrl(doc.avatarKey),
    Promise.all(
      (doc.badges ?? []).map(async (badge) => ({
        ...badge,
        url: await signedAssetUrl(badge.key),
      })),
    ),
  ]);

  return {
    fullName: doc.fullName,
    punchLine: doc.punchLine,
    avatarKey: doc.avatarKey,
    avatarUrl,
    linkedIn: doc.linkedIn,
    github: doc.github,
    stackOverflow: doc.stackOverflow,
    medium: doc.medium,
    resume: doc.resume,
    aboutMe: doc.aboutMe,
    seoTitle: doc.seoTitle,
    seoDescription: doc.seoDescription,
    skills: doc.skills ?? [],
    roles: doc.roles ?? [],
    badges,
    experiences: doc.experiences ?? [],
    education: doc.education ?? [],
    projects: doc.projects ?? [],
    mediumPostCount: doc.mediumPostCount ?? DEFAULT_MEDIUM_POST_COUNT,
    visibility: toVisibility(doc.visibility),
    updatedAt: doc.updatedAt,
  };
}

const DEFAULT_MEDIUM_POST_COUNT = 6;
const MAX_MEDIUM_POST_COUNT = 10;

function assertAssetKey(key: string): void {
  if (!isAssetKey(key)) throw new Error(`Invalid asset key: ${key}`);
}

export async function getProfile(): Promise<ProfileType | null> {
  const doc = await findProfile();
  return doc ? toProfile(doc) : null;
}

export async function saveProfile(input: ProfileInput): Promise<ProfileType> {
  assertAssetKey(input.avatarKey);
  input.badges.forEach((badge) => assertAssetKey(badge.key));
  if (input.mediumPostCount < 1 || input.mediumPostCount > MAX_MEDIUM_POST_COUNT) {
    throw new Error(`mediumPostCount must be between 1 and ${MAX_MEDIUM_POST_COUNT}`);
  }

  // Dynamoose rejects class instances, which is what type-graphql inputs are.
  const data = JSON.parse(JSON.stringify(input)) as ProfileData;
  return toProfile(await replaceProfile(data));
}
