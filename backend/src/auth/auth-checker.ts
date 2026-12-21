import type { Context } from "./context.js";
import type { AuthChecker } from "type-graphql";

export const authChecker: AuthChecker<Context> = ({ context }) => Boolean(context.user);
