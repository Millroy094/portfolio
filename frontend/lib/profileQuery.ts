export const PROFILE_FIELDS = `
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
  experiences: { organization: string; title: string; year: number }[];
  education: { institute: string; qualification: string; year: number }[];
  projects: { name: string; description: string | null; url: string | null }[];
  mediumPosts: {
    title: string;
    link: string;
    description: string | null;
    imageUrl: string | null;
    publishedAt: string | null;
  }[];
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
}
