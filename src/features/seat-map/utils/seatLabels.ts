import type { Seat, SeatClass, SeatPosition } from './buildSeatMap';

export const CLASS_LABELS: Record<SeatClass, string> = {
  business: 'Business',
  extra_legroom: 'Extra legroom',
  economy: 'Economy',
};

const POSITION_LABELS: Record<SeatPosition, string> = {
  window: 'Window',
  middle: 'Middle',
  aisle: 'Aisle',
};

export const describeSeat = ({ seatClass, position }: Seat): string =>
  `${CLASS_LABELS[seatClass]} · ${POSITION_LABELS[position]}`;
