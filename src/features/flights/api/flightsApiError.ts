export type FlightsApiErrorKind = 'offline' | 'timeout' | 'http' | 'invalid_response';

const MESSAGES: Record<FlightsApiErrorKind, string> = {
  offline: 'The flight service could not be reached. Check your connection and try again.',
  timeout: 'The flight service took too long to respond. Please try again.',
  http: 'The flight service is unavailable right now. Please try again shortly.',
  invalid_response: 'The flight service returned data we could not read.',
};

export class FlightsApiError extends Error {
  readonly kind: FlightsApiErrorKind;

  constructor(kind: FlightsApiErrorKind) {
    super(MESSAGES[kind]);
    this.name = 'FlightsApiError';
    this.kind = kind;
  }
}

export const getErrorMessage = (error: unknown): string =>
  error instanceof FlightsApiError
    ? error.message
    : 'Something went wrong while loading flights. Please try again.';
