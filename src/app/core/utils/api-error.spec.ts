import { HttpErrorResponse } from '@angular/common/http';
import { toApiError } from './api-error';

describe('toApiError', () => {
  it('reads the detail and the field errors of a ProblemDetail', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { detail: 'Validation failed', errors: { name: 'must not be blank' } },
    });
    expect(toApiError(error)).toEqual({
      message: 'Validation failed',
      fields: { name: 'must not be blank' },
    });
  });

  it('explains that the API cannot be reached', () => {
    expect(toApiError(new HttpErrorResponse({ status: 0 })).message).toContain('Cannot reach the server');
  });

  it('uses a generic message for any other error', () => {
    const generic = { message: 'Something went wrong. Please try again.', fields: {} };
    expect(toApiError(new HttpErrorResponse({ status: 500, error: null }))).toEqual(generic);
    expect(toApiError(new Error('boom'))).toEqual(generic);
  });
});
