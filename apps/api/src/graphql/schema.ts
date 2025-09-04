import { builder } from "./builder";
import "./types";
import "./events";
import "./queries";
import "./mutations";
import "./subscriptions";

export const schema = builder.toSchema({});
