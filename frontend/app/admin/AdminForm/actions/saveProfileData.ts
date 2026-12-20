"use server";

import { graphqlRequest } from "@/lib/graphql";

import type { ProfileSchemaType } from "../schema";

type Assets = { avatarKey?: string; badgeKeyLabels?: { key: string; label: string }[] };

const emptyToUndefined = (value: string | undefined | null) => value || undefined;

export async function saveProfileData(
  formData: ProfileSchemaType,
  _existingProfileId?: string | null,
  assets?: Assets,
) {
  if (!assets?.avatarKey) {
    throw new Error("avatarKey is required to save a profile");
  }

  const input = {
    fullName: formData.fullName,
    punchLine: emptyToUndefined(formData.punchLine),
    avatarKey: assets.avatarKey,
    linkedIn: emptyToUndefined(formData.linkedIn),
    github: emptyToUndefined(formData.github),
    stackOverflow: emptyToUndefined(formData.stackOverflow),
    medium: emptyToUndefined(formData.medium),
    resume: emptyToUndefined(formData.resume),
    aboutMe: emptyToUndefined(formData.aboutMe),
    seoTitle: formData.seoTitle,
    seoDescription: formData.seoDescription,
    skills: formData.skills ?? [],
    roles: (formData.roles ?? []).map((role) => role.value),
    badges: (assets.badgeKeyLabels ?? []).map(({ key, label }) => ({ key, label })),
    experiences: (formData.experiences ?? []).map(({ organization, title, year }) => ({
      organization,
      title,
      year,
    })),
    education: (formData.education ?? []).map(({ institute, qualification, year }) => ({
      institute,
      qualification,
      year,
    })),
    projects: (formData.projects ?? []).map(({ name, description, url }) => ({
      name,
      description: emptyToUndefined(description),
      url: emptyToUndefined(url),
    })),
    mediumPosts: (formData.mediumPosts ?? []).map((post) => ({
      title: post.title,
      link: post.link,
      description: emptyToUndefined(post.description),
      imageUrl: emptyToUndefined(post.imageUrl),
      publishedAt: emptyToUndefined(post.publishedAt),
    })),
    visibility: {
      roles: formData.visibility?.roles ?? true,
      badges: formData.visibility?.badges ?? true,
      aboutMe: formData.visibility?.aboutMe ?? true,
      experiences: formData.visibility?.experiences ?? true,
      education: formData.visibility?.education ?? true,
      projects: formData.visibility?.projects ?? true,
      skills: formData.visibility?.skills ?? true,
      posts: formData.visibility?.posts ?? true,
    },
  };

  await graphqlRequest(
    `mutation SaveProfile($input: ProfileInput!) { saveProfile(input: $input) { fullName } }`,
    { input },
    { authenticated: true },
  );

  return { ok: true, profileId: "profile" };
}
