import "reflect-metadata";
import { ObjectType, Field, ID, InputType, Int } from "type-graphql";

@ObjectType()
export class ProfileType {
  @Field(() => ID)
  id!: string;

  @Field()
  fullName!: string;

  @Field({ nullable: true })
  punchLine?: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field({ nullable: true })
  linkedIn?: string;

  @Field({ nullable: true })
  github?: string;

  @Field({ nullable: true })
  stackOverflow?: string;

  @Field({ nullable: true })
  medium?: string;

  @Field({ nullable: true })
  resume?: string;

  @Field({ nullable: true })
  aboutMe?: string;

  @Field(() => [String], { nullable: true })
  skills?: string[];

  @Field()
  seoTitle!: string;

  @Field()
  seoDescription!: string;

  @Field()
  showRoles!: boolean;

  @Field()
  showBadges!: boolean;

  @Field()
  showAboutMe!: boolean;

  @Field()
  showExperiences!: boolean;

  @Field()
  showEducation!: boolean;

  @Field()
  showProjects!: boolean;

  @Field()
  showSkills!: boolean;

  @Field()
  showPosts!: boolean;

  @Field(() => [RoleType], { nullable: true })
  roles?: RoleType[];

  @Field(() => [BadgeType], { nullable: true })
  badges?: BadgeType[];

  @Field(() => [ExperienceType], { nullable: true })
  experiences?: ExperienceType[];

  @Field(() => [EducationType], { nullable: true })
  education?: EducationType[];

  @Field(() => [ProjectType], { nullable: true })
  projects?: ProjectType[];

  @Field(() => [MediumPostType], { nullable: true })
  mediumPosts?: MediumPostType[];

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class RoleType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field()
  value!: string;

  @Field(() => Int)
  order!: number;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class BadgeType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field({ nullable: true })
  value?: string;

  @Field()
  label!: string;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class ExperienceType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field()
  organization!: string;

  @Field()
  title!: string;

  @Field(() => Int)
  year!: number;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class EducationType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field()
  institute!: string;

  @Field()
  qualification!: string;

  @Field(() => Int)
  year!: number;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class ProjectType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  url?: string;

  @Field(() => Int)
  order!: number;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class MediumPostType {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  profileId!: string;

  @Field()
  title!: string;

  @Field()
  link!: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  publishedAt?: string;

  @Field(() => Int)
  order!: number;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}

// Input Types
@InputType()
export class CreateProfileInput {
  @Field()
  fullName!: string;

  @Field({ nullable: true })
  punchLine?: string;

  @Field({ nullable: true })
  avatarKey?: string;

  @Field()
  seoTitle!: string;

  @Field()
  seoDescription!: string;
}

@InputType()
export class UpdateProfileInput {
  @Field({ nullable: true })
  fullName?: string;

  @Field({ nullable: true })
  punchLine?: string;

  @Field({ nullable: true })
  avatarKey?: string;

  @Field({ nullable: true })
  linkedIn?: string;

  @Field({ nullable: true })
  github?: string;

  @Field({ nullable: true })
  stackOverflow?: string;

  @Field({ nullable: true })
  medium?: string;

  @Field({ nullable: true })
  resume?: string;

  @Field({ nullable: true })
  aboutMe?: string;

  @Field(() => [String], { nullable: true })
  skills?: string[];

  @Field({ nullable: true })
  seoTitle?: string;

  @Field({ nullable: true })
  seoDescription?: string;

  @Field({ nullable: true })
  showRoles?: boolean;

  @Field({ nullable: true })
  showBadges?: boolean;

  @Field({ nullable: true })
  showAboutMe?: boolean;

  @Field({ nullable: true })
  showExperiences?: boolean;

  @Field({ nullable: true })
  showEducation?: boolean;

  @Field({ nullable: true })
  showProjects?: boolean;

  @Field({ nullable: true })
  showSkills?: boolean;

  @Field({ nullable: true })
  showPosts?: boolean;
}

@InputType()
export class CreateRoleInput {
  @Field()
  value!: string;

  @Field(() => Int)
  order!: number;
}

@InputType()
export class UpdateRoleInput {
  @Field({ nullable: true })
  value?: string;

  @Field(() => Int, { nullable: true })
  order?: number;
}

@InputType()
export class CreateBadgeInput {
  @Field()
  value!: string;

  @Field()
  label!: string;
}

@InputType()
export class UpdateBadgeInput {
  @Field({ nullable: true })
  value?: string;

  @Field({ nullable: true })
  label?: string;
}

@InputType()
export class CreateExperienceInput {
  @Field()
  organization!: string;

  @Field()
  title!: string;

  @Field(() => Int)
  year!: number;
}

@InputType()
export class UpdateExperienceInput {
  @Field({ nullable: true })
  organization?: string;

  @Field({ nullable: true })
  title?: string;

  @Field(() => Int, { nullable: true })
  year?: number;
}

@InputType()
export class CreateEducationInput {
  @Field()
  institute!: string;

  @Field()
  qualification!: string;

  @Field(() => Int)
  year!: number;
}

@InputType()
export class UpdateEducationInput {
  @Field({ nullable: true })
  institute?: string;

  @Field({ nullable: true })
  qualification?: string;

  @Field(() => Int, { nullable: true })
  year?: number;
}

@InputType()
export class CreateProjectInput {
  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  url?: string;

  @Field(() => Int)
  order!: number;
}

@InputType()
export class UpdateProjectInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  url?: string;

  @Field(() => Int, { nullable: true })
  order?: number;
}

@InputType()
export class CreateMediumPostInput {
  @Field()
  title!: string;

  @Field()
  link!: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  publishedAt?: string;

  @Field(() => Int)
  order!: number;
}

@InputType()
export class UpdateMediumPostInput {
  @Field({ nullable: true })
  title?: string;

  @Field({ nullable: true })
  link?: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  publishedAt?: string;

  @Field(() => Int, { nullable: true })
  order?: number;
}
