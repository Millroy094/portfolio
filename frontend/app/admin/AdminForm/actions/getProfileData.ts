"use server";

import { fetchProfile } from "@/lib/graphql/profile";

import type { ProfileSchemaType } from "../schema";

export async function getProfileData(): Promise<{
  profileId: string | null;
  data: ProfileSchemaType | null;
}> {
  const p = await fetchProfile({ authenticated: true });

  if (!p) return { profileId: null, data: null };

  return {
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
      mediumPostCount: p.mediumPostCount,
      skills: p.skills,
      visibility: p.visibility,
    },
  };
}
