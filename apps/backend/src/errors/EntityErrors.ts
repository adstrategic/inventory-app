import CustomError from "./CustomError.js";
import type { ErrorCode } from "./types.js";

/**
 * Entity not found error (404)
 * Thrown when an entity cannot be found by ID or sequence
 */
export class EntityNotFoundError extends CustomError<ErrorCode> {
  constructor(message: string) {
    super({ message, statusCode: 404, code: "ERR_NF" });
  }
}

/**
 * Entity validation error (400)
 * Thrown when client data validation fails
 */
export class EntityValidationError extends CustomError<ErrorCode> {
  constructor(message: string) {
    super({ message, statusCode: 400, code: "ERR_VALID" });
  }
}
