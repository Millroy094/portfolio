import { Field, ObjectType } from "type-graphql";

import { BadgeType } from "./badge.type.js";
import { EducationType } from "./education.type.js";
import { ExperienceType } from "./experience.type.js";
import { MediumPostType } from "./medium-post.type.js";
import { ProjectType } from "./project.type.js";
import { VisibilityType } from "./visibility.type.js";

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
