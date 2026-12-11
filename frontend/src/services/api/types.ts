/** Success envelope returned by every API endpoint. */
export interface ApiResponse<T> {
  message: string;
  data: T;
}

/** Error body returned by the API. `errors` maps field names to messages on validation failures. */
export interface ApiErrorBody {
  message: string;
  errors?: Record<string, string>;
}
