import { Field, InputType, ObjectType } from "type-graphql";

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
