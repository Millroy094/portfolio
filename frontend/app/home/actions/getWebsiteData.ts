"use server";

import { connection } from "next/server";

import { graphqlRequest } from "@/lib/graphql";
import { PROFILE_FIELDS, type ProfileResponse } from "@/lib/profileQuery";

const REVALIDATE_SECONDS = 1800;

export type ExperienceData = {
  year: number | null;
  title: string;
  organization: string;
};

export type EducationData = {
  year: number | null;
  qualification: string;
  institute: string;
};

type ProjectData = {
  url: string;
  description: string;
  name: string;
};

export type BadgesData = {
  url: string;
  label: string;
};

export type MediumPost = {
  title: string;
  link: string;
  publishedAt: string;
  description: string;
  imageUrl: string;
};

export type WebsiteData = {
  seoTitle: string;
  seoDescription: string;
  fullName: string;
  punchLine: string;
  aboutMe: string;
  github: string;
  linkedin: string;
  stackOverflow: string;
  medium: string;
  resume: string;
  roles: string[];
  skills: string[];
  avatarUrl: string;
  badges: BadgesData[];
  experiences: ExperienceData[];
  education: EducationData[];
  projects: ProjectData[];
  mediumPosts: MediumPost[];

  visibility: {
    roles: boolean;
    badges: boolean;
    aboutMe: boolean;
    experiences: boolean;
    education: boolean;
    projects: boolean;
    skills: boolean;
    posts: boolean;
  };
};

const emptyWebsiteData: WebsiteData = {
  seoTitle: "",
  seoDescription: "",
  fullName: "",
  aboutMe: "",
  github: "",
  linkedin: "",
  stackOverflow: "",
  medium: "",
  resume: "",
  punchLine: "",
  skills: [],
  avatarUrl: "",
  badges: [],
  roles: [],
  experiences: [],
  education: [],
  projects: [],
  mediumPosts: [],

  visibility: {
    roles: true,
    badges: true,
    aboutMe: true,
    experiences: true,
    education: true,
    projects: true,
    skills: true,
    posts: true,
  },
};

export default async function getWebsiteData(): Promise<WebsiteData> {
  // Render at request time: there is no backend to read from during `next build`.
  await connection();

  try {
    const { profile: p } = await graphqlRequest<{ profile: ProfileResponse | null }>(
      `query WebsiteData { profile { ${PROFILE_FIELDS} } }`,
      {},
      { revalidate: REVALIDATE_SECONDS },
    );

    if (!p) return emptyWebsiteData;

    const { visibility } = p;

    return {
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      fullName: p.fullName,
      punchLine: p.punchLine ?? "",
      aboutMe: visibility.aboutMe ? (p.aboutMe ?? "") : "",
      github: p.github ?? "",
      linkedin: p.linkedIn ?? "",
      stackOverflow: p.stackOverflow ?? "",
      medium: p.medium ?? "",
      resume: p.resume ?? "",
      roles: visibility.roles ? p.roles : [],
      skills: visibility.skills ? p.skills : [],
      avatarUrl: p.avatarUrl ?? "",
      badges: visibility.badges
        ? p.badges.flatMap((badge) => (badge.url ? [{ url: badge.url, label: badge.label }] : []))
        : [],
      experiences: visibility.experiences ? p.experiences : [],
      education: visibility.education ? p.education : [],
      projects: visibility.projects
        ? p.projects.map((project) => ({
            name: project.name,
            description: project.description ?? "",
            url: project.url ?? "",
          }))
        : [],
      mediumPosts: visibility.posts
        ? p.mediumPosts.map((post) => ({
            title: post.title,
            link: post.link,
            description: post.description ?? "",
            imageUrl: post.imageUrl ?? "",
            publishedAt: post.publishedAt ?? "",
          }))
        : [],
      visibility,
    };
  } catch (error) {
    console.error("There has been issue retrieving data", error);
    return emptyWebsiteData;
  }
}
