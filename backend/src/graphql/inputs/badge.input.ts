import { Field, InputType } from "type-graphql";

@InputType("BadgeInput")
export class BadgeInput {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  label!: string;
}
