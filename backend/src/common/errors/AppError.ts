/**
 * An expected, client-facing error. Anything thrown that is not an AppError
 * is treated as a bug and answered with a generic 500.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static badRequest = (message: string, errors?: Record<string, string>) => new AppError(400, message, errors);
  static unauthorized = (message = 'Authentication required.') => new AppError(401, message);
  static notFound = (message = 'Resource not found.') => new AppError(404, message);
  static conflict = (message: string) => new AppError(409, message);
  static unprocessable = (message: string, errors?: Record<string, string>) => new AppError(422, message, errors);
}
