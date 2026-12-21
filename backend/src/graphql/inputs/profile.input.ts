import { Field, InputType } from "type-graphql";

import { EducationType } from "../types/education.type.js";
import { ExperienceType } from "../types/experience.type.js";
import { MediumPostType } from "../types/medium-post.type.js";
import { ProjectType } from "../types/project.type.js";
import { VisibilityType } from "../types/visibility.type.js";
import { BadgeInput } from "./badge.input.js";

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
