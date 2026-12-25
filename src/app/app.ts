import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "../middlewares/error.middleware.ts";
import { authRoute } from "../modules/auth/routes/auth.routes.ts";
import { gameRoute } from "../modules/game/routes/game.route.ts";
import { scoreRoute } from "../modules/score/routes/score.route.ts";
import { leaderboardRoute } from "../modules/leaderboard/routes/leaderboard.route.ts";
import { reportRoute } from "../modules/reports/routes/report.route.ts";

const app: Express = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/games", gameRoute);
app.use("/api/v1/scores", scoreRoute);
app.use("/api/v1/leaderboards", leaderboardRoute);
app.use("/api/v1/reports", reportRoute);

app.use(errorMiddleware);

export default app;
