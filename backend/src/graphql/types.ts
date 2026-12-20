import { Field, InputType, Int, ObjectType, registerEnumType } from "type-graphql";

export enum AssetKind {
  AVATAR = "avatars",
  BADGE = "badges",
}

registerEnumType(AssetKind, { name: "AssetKind" });

@ObjectType("Badge")
export class BadgeType {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  label!: string;

  @Field(() => String, { nullable: true })
  url?: string;
}

@ObjectType("Experience")
@InputType("ExperienceInput")
export class ExperienceType {
  @Field(() => String)
  organization!: string;

  @Field(() => String)
  title!: string;

  @Field(() => Int)
  year!: number;
}

@ObjectType("Education")
@InputType("EducationInput")
export class EducationType {
  @Field(() => String)
  institute!: string;

  @Field(() => String)
  qualification!: string;

  @Field(() => Int)
  year!: number;
}

@ObjectType("Project")
@InputType("ProjectInput")
export class ProjectType {
  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true })
  url?: string;
}

@ObjectType("MediumPost")
@InputType("MediumPostInput")
export class MediumPostType {
  @Field(() => String)
  title!: string;

  @Field(() => String)
  link!: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true })
  imageUrl?: string;

  @Field(() => String, { nullable: true })
  publishedAt?: string;
}

@ObjectType("Visibility")
@InputType("VisibilityInput")
export class VisibilityType {
  @Field(() => Boolean)
  roles!: boolean;

  @Field(() => Boolean)
  badges!: boolean;

  @Field(() => Boolean)
  aboutMe!: boolean;

  @Field(() => Boolean)
  experiences!: boolean;

  @Field(() => Boolean)
  education!: boolean;

  @Field(() => Boolean)
  projects!: boolean;

  @Field(() => Boolean)
  skills!: boolean;

  @Field(() => Boolean)
  posts!: boolean;
}

@ObjectType("Profile")
export class ProfileType {
  @Field(() => String)
  fullName!: string;

  @Field(() => String, { nullable: true })
  punchLine?: string;

  @Field(() => String, { nullable: true })
  avatarKey?: string;

  @Field(() => String, { nullable: true })
  avatarUrl?: string;

  @Field(() => String, { nullable: true })
  linkedIn?: string;

  @Field(() => String, { nullable: true })
  github?: string;

  @Field(() => String, { nullable: true })
  stackOverflow?: string;

  @Field(() => String, { nullable: true })
  medium?: string;

  @Field(() => String, { nullable: true })
  resume?: string;

  @Field(() => String, { nullable: true })
  aboutMe?: string;

  @Field(() => String)
  seoTitle!: string;

  @Field(() => String)
  seoDescription!: string;

  @Field(() => [String])
  skills!: string[];

  @Field(() => [String])
  roles!: string[];

  @Field(() => [BadgeType])
  badges!: BadgeType[];

  @Field(() => [ExperienceType])
  experiences!: ExperienceType[];

  @Field(() => [EducationType])
  education!: EducationType[];

  @Field(() => [ProjectType])
  projects!: ProjectType[];

  @Field(() => [MediumPostType])
  mediumPosts!: MediumPostType[];

  @Field(() => VisibilityType)
  visibility!: VisibilityType;

  @Field(() => Date, { nullable: true })
  updatedAt?: Date;
}

@InputType("BadgeInput")
export class BadgeInput {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  label!: string;
}

@InputType("ProfileInput")
export class ProfileInput {
  @Field(() => String)
  fullName!: string;

  @Field(() => String, { nullable: true })
  punchLine?: string;

  @Field(() => String)
  avatarKey!: string;

  @Field(() => String, { nullable: true })
  linkedIn?: string;

  @Field(() => String, { nullable: true })
  github?: string;

  @Field(() => String, { nullable: true })
  stackOverflow?: string;

  @Field(() => String, { nullable: true })
  medium?: string;

  @Field(() => String, { nullable: true })
  resume?: string;

  @Field(() => String, { nullable: true })
  aboutMe?: string;

  @Field(() => String)
  seoTitle!: string;

  @Field(() => String)
  seoDescription!: string;

  @Field(() => [String])
  skills!: string[];

  @Field(() => [String])
  roles!: string[];

  @Field(() => [BadgeInput])
  badges!: BadgeInput[];

  @Field(() => [ExperienceType])
  experiences!: ExperienceType[];

  @Field(() => [EducationType])
  education!: EducationType[];

  @Field(() => [ProjectType])
  projects!: ProjectType[];

  @Field(() => [MediumPostType])
  mediumPosts!: MediumPostType[];

  @Field(() => VisibilityType)
  visibility!: VisibilityType;
}

@ObjectType("UploadTarget")
export class UploadTarget {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  url!: string;
}
