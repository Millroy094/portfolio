import { Field, InputType, Int, ObjectType } from "type-graphql";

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
