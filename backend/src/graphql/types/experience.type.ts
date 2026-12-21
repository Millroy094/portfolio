import { Field, InputType, Int, ObjectType } from "type-graphql";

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
