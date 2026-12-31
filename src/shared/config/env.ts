const flightsApiUrl = process.env.EXPO_PUBLIC_FLIGHTS_API_URL?.trim();

export const env = {
  flightsApiUrl: flightsApiUrl ? flightsApiUrl : null,
} as const;
