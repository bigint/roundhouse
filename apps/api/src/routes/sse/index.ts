import { Hono } from "hono";
import authMiddleware from "@/middlewares/auth";
import getThreads from "./getThreads";

const app = new Hono();

app.get("/", authMiddleware, getThreads);

export default app;
