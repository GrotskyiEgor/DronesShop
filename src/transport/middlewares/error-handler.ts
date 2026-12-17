import type { NextFunction, Request, Response } from "express";
import { AppError, ValidationError } from "../../shared/errors.js";
import type { ErrorResponse, ValidationErrorResponse } from "../dto/common.js";

export function errorHandler(
	error: unknown,
	_req: Request,
	res: Response<ErrorResponse | ValidationErrorResponse>,
	next: NextFunction,
): void {
	if (res.headersSent) {
		next(error);
		return;
	}

	if (error instanceof ValidationError) {
		res
			.status(error.status)
			.json({ message: error.message, errors: error.errors });
		return;
	}

	if (error instanceof AppError) {
		res.status(error.status).json({ message: error.message });
		return;
	}

	if (error instanceof Error && "type" in error) {
		if (error.type === "entity.parse.failed") {
			res.status(400).json({ message: "Invalid JSON" });
			return;
		}
		if (error.type === "entity.too.large") {
			res.status(413).json({ message: "Request body is too large" });
			return;
		}
	}

	console.error(error);
	res.status(500).json({ message: "Internal server error" });
}