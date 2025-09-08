import { Hono } from "hono";
import discordAuth from "./discord";
import logout from "./logout";

const app = new Hono();

app.route("/discord", discordAuth);
app.route("/logout", logout);

export default app;
