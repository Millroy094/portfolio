import { Field, InputType, ObjectType } from "type-graphql";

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
