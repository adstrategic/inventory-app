import CustomError from "./CustomError.js";
import type { ErrorCode } from "./types.js";

export class FormFieldError<
  T extends Record<string, any> = Record<string, any>,
> extends CustomError<ErrorCode> {
  public field: keyof T;

  constructor({
    message,
    field,
    code,
  }: {
    message: string;
    field: keyof T;
    code?: ErrorCode;
  }) {
    super({ message, statusCode: 400, code });
    this.field = field;
  }
}
