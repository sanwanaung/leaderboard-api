import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "../middlewares/error.middleware.ts";
import { authRoute } from "../modules/auth/routes/auth.routes.ts";
import { gameRoute } from "../modules/game/routes/game.route.ts";

const app: Express = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/scores", gameRoute);

app.use(errorMiddleware);

export default app;
