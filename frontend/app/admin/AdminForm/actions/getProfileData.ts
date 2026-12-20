"use server";

import { graphqlRequest } from "@/lib/graphql";
import { PROFILE_FIELDS, type ProfileResponse } from "@/lib/profileQuery";

import type { ProfileSchemaType } from "../schema";

export async function getProfileData(): Promise<{
  profileId: string | null;
  data: ProfileSchemaType | null;
}> {
  const { profile: p } = await graphqlRequest<{ profile: ProfileResponse | null }>(
    `query AdminProfile { profile { ${PROFILE_FIELDS} } }`,
    {},
    { authenticated: true },
  );

  if (!p) return { profileId: null, data: null };

  return {
    // The backend stores a single profile document; keep a stable non-null id
    // so the form knows a profile already exists.
    profileId: "profile",
    data: {
      avatar: p.avatarKey ?? "",
      fullName: p.fullName,
      punchLine: p.punchLine ?? "",
      linkedIn: p.linkedIn ?? "",
      github: p.github ?? "",
      stackOverflow: p.stackOverflow ?? "",
      medium: p.medium ?? "",
      resume: p.resume ?? "",
      aboutMe: p.aboutMe || "<p></p>",
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      roles: p.roles.map((value) => ({ value })),
      badges: p.badges.map((badge) => ({ value: badge.key, label: badge.label })),
      experiences: p.experiences,
      education: p.education,
      projects: p.projects.map((project) => ({
        name: project.name,
        description: project.description ?? "",
        url: project.url ?? "",
      })),
      mediumPosts: p.mediumPosts.map((post) => ({
        title: post.title,
        link: post.link,
        description: post.description ?? "",
        imageUrl: post.imageUrl ?? "",
        publishedAt: post.publishedAt ?? "",
      })),
      skills: p.skills,
      visibility: p.visibility,
    },
  };
}
