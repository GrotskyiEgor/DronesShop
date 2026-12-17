import type { RequestHandler } from "express";
import type { ZodError, ZodType } from "zod";
import { ValidationError, type ValidationIssue } from "../../shared/errors.js";

export interface RequestSchemas {
	params?: ZodType;
	query?: ZodType;
	body?: ZodType;
}

function toIssues(error: ZodError): ValidationIssue[] {
	return error.issues.map((issue) => ({
		path: issue.path.map(String).join("."),
		message: issue.message,
	}));
}

export function validate(schemas: RequestSchemas): RequestHandler<unknown> {
	return (req, _res, next) => {
		if (schemas.params) {
			const result = schemas.params.safeParse(req.params);
			if (!result.success) {
				throw new ValidationError(
					"Invalid route parameters",
					400,
					toIssues(result.error),
				);
			}
			req.params = result.data;
		}

		if (schemas.query) {
			const result = schemas.query.safeParse(req.query);
			if (!result.success) {
				throw new ValidationError(
					"Invalid query parameters",
					400,
					toIssues(result.error),
				);
			}
			Object.defineProperty(req, "query", {
				value: result.data,
				writable: true,
				configurable: true,
				enumerable: true,
			});
		}

		if (schemas.body) {
			const result = schemas.body.safeParse(req.body);
			if (!result.success) {
				throw new ValidationError(
					"Invalid request body",
					422,
					toIssues(result.error),
				);
			}
			req.body = result.data;
		}

		next();
	};
}