import { buildSchemaSync } from "type-graphql";

import { authChecker } from "../auth/auth-checker.js";
import { AssetResolver } from "./resolvers/asset.resolver.js";
import { ProfileResolver } from "./resolvers/profile.resolver.js";

export const schema = buildSchemaSync({
  resolvers: [ProfileResolver, AssetResolver],
  authChecker,
  validate: false,
});
