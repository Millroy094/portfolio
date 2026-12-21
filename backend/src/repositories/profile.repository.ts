import { PROFILE_ID, Profile, type ProfileDocument } from "../models/profile.model.js";

export type ProfileData = Omit<ProfileDocument, "id" | "updatedAt">;

export async function findProfile(): Promise<ProfileDocument | undefined> {
  return Profile.get(PROFILE_ID);
}

export async function replaceProfile(data: ProfileData): Promise<ProfileDocument> {
  return Profile.create({ ...data, id: PROFILE_ID }, { overwrite: true });
}
