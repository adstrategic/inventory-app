export class DispatchOrderItemUpdateError extends Error {
  readonly index: number;
  readonly fieldName: string;

  constructor(index: number, fieldName: string, message: string) {
    super(message);
    this.name = "DispatchOrderItemUpdateError";
    this.index = index;
    this.fieldName = fieldName;
  }
}

export function getDispatchOrderItemFieldPath(
  index: number,
  fieldName: string,
): string {
  return `dispatchOrderU.${index}.${fieldName}`;
}
