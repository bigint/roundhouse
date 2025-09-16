export type ErrorMetadata = Record<string, unknown>;

export interface ApiErrorResponse {
  message: string;
  metadata?: ErrorMetadata;
}

const createErrorResponse = (
  message: string,
  metadata?: ErrorMetadata
): ApiErrorResponse => ({
  message,
  ...(metadata ? { metadata } : {})
});

export default createErrorResponse;
