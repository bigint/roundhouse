import { Hono } from "hono";
import discordAuth from "./discord";

const app = new Hono();

app.route("/discord", discordAuth);

export default app;
