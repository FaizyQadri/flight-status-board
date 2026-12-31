import { fetchRemoteFlights } from '@/features/flights/api/remoteFlights';
import { REQUEST_TIMEOUT_MS } from '@/shared/config/constants';

import { createFlight } from '../../helpers/createFlight';

const URL = 'https://example.com/flights';
const mockFetch = jest.fn();
const originalFetch = globalThis.fetch;

const respondWith = (body: string, ok = true) =>
  mockFetch.mockResolvedValue({ ok, text: async () => body });

describe('fetchRemoteFlights', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    globalThis.fetch = mockFetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.useRealTimers();
  });

  it('returns the parsed flights', async () => {
    respondWith(JSON.stringify([createFlight()]));
    await expect(fetchRemoteFlights(URL)).resolves.toEqual([createFlight()]);
  });

  it.each([
    ['http', () => respondWith('Not found', false)],
    ['invalid_response', () => respondWith('<html></html>')],
    ['invalid_response', () => respondWith(JSON.stringify([{ name: 'Gaming Mouse' }]))],
    ['offline', () => mockFetch.mockRejectedValue(new TypeError('Network request failed'))],
  ])('reports a %s error', async (kind, arrange) => {
    arrange();
    await expect(fetchRemoteFlights(URL)).rejects.toMatchObject({ kind });
  });

  it('gives up when the request takes too long', async () => {
    jest.useFakeTimers();
    mockFetch.mockImplementation(
      (_url: string, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('Aborted')));
        }),
    );

    const assertion = expect(fetchRemoteFlights(URL)).rejects.toMatchObject({ kind: 'timeout' });
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
    await assertion;
  });
});
