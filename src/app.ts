import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { createAuthModule } from "./modules/auth.js";
import { createDb } from "./prisma/db.js";
import { ROUTES } from "./shared/constants/routes.js";
import { errorHandler } from "./transport/middlewares/error-handler.js";

const db = createDb(config.databaseUrl);

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use(ROUTES.AUTH, createAuthModule(db, config));

app.use(errorHandler);

app.listen(config.port, () => {
	console.log(`API listening on ${config.port}`);
});
