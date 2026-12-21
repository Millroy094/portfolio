import { Arg, Authorized, Mutation, Query, Resolver } from "type-graphql";

import { getProfile, saveProfile } from "../../services/profile.service.js";
import { ProfileInput } from "../inputs/profile.input.js";
import { ProfileType } from "../types/profile.type.js";

@Resolver()
export class ProfileResolver {
  @Query(() => ProfileType, { nullable: true })
  async profile(): Promise<ProfileType | null> {
    return getProfile();
  }

  @Authorized()
  @Mutation(() => ProfileType)
  async saveProfile(@Arg("input", () => ProfileInput) input: ProfileInput): Promise<ProfileType> {
    return saveProfile(input);
  }
}
