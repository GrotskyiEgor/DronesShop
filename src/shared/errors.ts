export interface ValidationIssue {
	path: string;
	message: string;
}

export class AppError extends Error {
	readonly status: number;

	constructor(message: string, status: number) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

export class NotFoundError extends AppError {
	constructor(resource: string) {
		super(`${resource} not found`, 404);
	}
}

export class ConflictError extends AppError {
	constructor(resource: string) {
		super(`${resource} already exists`, 409);
	}
}

export class InvalidDataError extends AppError {
	constructor(resource: string) {
		super(`${resource} data is invalid`, 422);
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = "Unauthorized") {
		super(message, 401);
	}
}

export class ValidationError extends AppError {
	readonly errors: ValidationIssue[];

	constructor(message: string, status: number, errors: ValidationIssue[]) {
		super(message, status);
		this.errors = errors;
	}
}