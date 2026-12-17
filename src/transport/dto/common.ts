import { z } from "zod";
import type { ValidationIssue } from "../../shared/errors.js";

export interface ErrorResponse {
	message: string;
}

export interface MessageResponse {
	message: string;
}

export interface ValidationErrorResponse extends ErrorResponse {
	errors: ValidationIssue[];
}

export const idParamsSchema = z.object({
	id: z.coerce.number().int().positive(),
});

export type IdParams = z.infer<typeof idParamsSchema>;

export type NoParams = Record<string, never>;