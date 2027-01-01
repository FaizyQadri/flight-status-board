import { FLIGHT_STATUSES } from '@/features/flights/types';
import { getSeatsClosedReason } from '@/features/seat-map/utils/seatAvailability';

describe('getSeatsClosedReason', () => {
  it('closes seat selection only for cancelled, departed and landed flights', () => {
    const closed = FLIGHT_STATUSES.filter((status) => getSeatsClosedReason(status) !== null);
    expect(closed).toEqual(['cancelled', 'departed', 'landed']);
  });
});
