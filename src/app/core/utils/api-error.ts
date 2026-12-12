import { HttpErrorResponse } from '@angular/common/http';

export interface ApiError {
  message: string;
  /** Validation message of each field, for example { name: "must not be blank" }. */
  fields: Record<string, string>;
}

/** Reads the ProblemDetail body (RFC 7807) that the API returns for every error. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return { message: 'Cannot reach the server. Check that the API is running.', fields: {} };
    }
    if (typeof error.error?.detail === 'string') {
      return { message: error.error.detail, fields: error.error.errors ?? {} };
    }
  }
  return { message: 'Something went wrong. Please try again.', fields: {} };
}
