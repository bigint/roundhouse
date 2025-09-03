import { Hono } from "hono";
import discordAuth from "./discord";
import logout from "./logout";
import me from "./me";

const app = new Hono();

app.route("/discord", discordAuth);
app.get("/me", me);
app.post("/logout", logout);

export default app;
