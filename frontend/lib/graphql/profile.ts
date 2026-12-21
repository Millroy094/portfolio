import { graphqlRequest } from "./client";

const PROFILE_FIELDS = `
  fullName
  punchLine
  avatarKey
  avatarUrl
  linkedIn
  github
  stackOverflow
  medium
  resume
  aboutMe
  seoTitle
  seoDescription
  skills
  roles
  badges { key label url }
  experiences { organization title year }
  education { institute qualification year }
  projects { name description url }
  mediumPosts { title link description imageUrl publishedAt }
  visibility { roles badges aboutMe experiences education projects skills posts }
`;

export interface Visibility {
  roles: boolean;
  badges: boolean;
  aboutMe: boolean;
  experiences: boolean;
  education: boolean;
  projects: boolean;
  skills: boolean;
  posts: boolean;
}

export interface Experience {
  organization: string;
  title: string;
  year: number;
}

export interface Education {
  institute: string;
  qualification: string;
  year: number;
}

export interface ProfileResponse {
  fullName: string;
  punchLine: string | null;
  avatarKey: string | null;
  avatarUrl: string | null;
  linkedIn: string | null;
  github: string | null;
  stackOverflow: string | null;
  medium: string | null;
  resume: string | null;
  aboutMe: string | null;
  seoTitle: string;
  seoDescription: string;
  skills: string[];
  roles: string[];
  badges: { key: string; label: string; url: string | null }[];
  experiences: Experience[];
  education: Education[];
  projects: { name: string; description: string | null; url: string | null }[];
  mediumPosts: {
    title: string;
    link: string;
    description: string | null;
    imageUrl: string | null;
    publishedAt: string | null;
  }[];
  visibility: Visibility;
}

export interface ProfileInput {
  fullName: string;
  punchLine?: string;
  avatarKey: string;
  linkedIn?: string;
  github?: string;
  stackOverflow?: string;
  medium?: string;
  resume?: string;
  aboutMe?: string;
  seoTitle: string;
  seoDescription: string;
  skills: string[];
  roles: string[];
  badges: { key: string; label: string }[];
  experiences: Experience[];
  education: Education[];
  projects: { name: string; description?: string; url?: string }[];
  mediumPosts: {
    title: string;
    link: string;
    description?: string;
    imageUrl?: string;
    publishedAt?: string;
  }[];
  visibility: Visibility;
}

export async function fetchProfile({ authenticated = false } = {}) {
  const { profile } = await graphqlRequest<{ profile: ProfileResponse | null }>(
    `query Profile { profile { ${PROFILE_FIELDS} } }`,
    {},
    { authenticated },
  );
  return profile;
}

export async function saveProfile(input: ProfileInput): Promise<void> {
  await graphqlRequest(
    `mutation SaveProfile($input: ProfileInput!) { saveProfile(input: $input) { fullName } }`,
    { input },
    { authenticated: true },
  );
}
