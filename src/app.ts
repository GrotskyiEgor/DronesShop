import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

import { config } from "./config.js";

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.listen(config.port, () => {
	console.log(`API listening on ${config.port}`);
});
