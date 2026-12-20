import { Arg, Authorized, Mutation, Query, Resolver } from "type-graphql";

import { PROFILE_ID, Profile, VISIBILITY_KEYS, type ProfileDocument } from "../database/models.js";
import { buildAssetKey, getDownloadUrl, getUploadUrl, isAssetKey } from "../services/s3.js";
import { AssetKind, ProfileInput, ProfileType, UploadTarget, VisibilityType } from "./types.js";

async function signedUrlOrUndefined(key: string | undefined): Promise<string | undefined> {
  if (!key || !isAssetKey(key)) return undefined;
  try {
    return await getDownloadUrl(key);
  } catch (error) {
    console.error(`Failed to sign URL for ${key}:`, error);
    return undefined;
  }
}

function toVisibility(stored: ProfileDocument["visibility"]): VisibilityType {
  return Object.fromEntries(
    VISIBILITY_KEYS.map((key) => [key, stored?.[key] ?? true]),
  ) as unknown as VisibilityType;
}

async function toProfile(doc: ProfileDocument): Promise<ProfileType> {
  const [avatarUrl, badges] = await Promise.all([
    signedUrlOrUndefined(doc.avatarKey),
    Promise.all(
      (doc.badges ?? []).map(async (badge) => ({
        ...badge,
        url: await signedUrlOrUndefined(badge.key),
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
    mediumPosts: doc.mediumPosts ?? [],
    visibility: toVisibility(doc.visibility),
    updatedAt: doc.updatedAt,
  };
}

function assertAssetKey(key: string): void {
  if (!isAssetKey(key)) throw new Error(`Invalid asset key: ${key}`);
}

@Resolver()
export class ProfileResolver {
  @Query(() => ProfileType, { nullable: true })
  async profile(): Promise<ProfileType | null> {
    const doc = await Profile.get(PROFILE_ID);
    return doc ? toProfile(doc) : null;
  }

  @Query(() => String, { nullable: true })
  async assetUrl(@Arg("key", () => String) key: string): Promise<string | undefined> {
    return signedUrlOrUndefined(key);
  }

  @Authorized()
  @Mutation(() => ProfileType)
  async saveProfile(@Arg("input", () => ProfileInput) input: ProfileInput): Promise<ProfileType> {
    assertAssetKey(input.avatarKey);
    input.badges.forEach((badge) => assertAssetKey(badge.key));

    // Plain object copy: type-graphql inputs are class instances, which Dynamoose rejects.
    const data = JSON.parse(JSON.stringify(input)) as Omit<ProfileDocument, "id">;
    const doc = await Profile.create({ ...data, id: PROFILE_ID }, { overwrite: true });
    return toProfile(doc);
  }

  @Authorized()
  @Mutation(() => UploadTarget)
  async createUploadUrl(
    @Arg("kind", () => AssetKind) kind: AssetKind,
    @Arg("fileName", () => String) fileName: string,
    @Arg("contentType", () => String) contentType: string,
  ): Promise<UploadTarget> {
    if (!/^image\/[\w.+-]+$/.test(contentType)) {
      throw new Error("Only image uploads are allowed");
    }
    const key = buildAssetKey(kind, fileName);
    return { key, url: await getUploadUrl(key, contentType) };
  }
}
