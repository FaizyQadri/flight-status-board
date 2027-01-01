import { HOME_UTC_OFFSET_MINUTES } from '@/shared/config/constants';

export const SECOND_MS = 1_000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (value: number): string => String(value).padStart(2, '0');

const toHomeAirportDate = (timestamp: number): Date =>
  new Date(timestamp + HOME_UTC_OFFSET_MINUTES * MINUTE_MS);

export const formatAirportTime = (time: string | number): string => {
  const date = toHomeAirportDate(new Date(time).getTime());
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
};

export const formatAirportDate = (time: string | number): string => {
  const date = toHomeAirportDate(new Date(time).getTime());
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};

export const formatAirportDateKey = (time: string | number): string => {
  const date = toHomeAirportDate(new Date(time).getTime());
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const formatDuration = (milliseconds: number): string => {
  const totalMinutes = Math.floor(Math.abs(milliseconds) / MINUTE_MS);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}h` : `${hours}h ${pad(minutes)}m`;
};

export const formatRelativeToNow = (time: string, now: number): string => {
  const difference = new Date(time).getTime() - now;
  if (Math.abs(difference) < MINUTE_MS) return 'now';
  return difference > 0 ? `in ${formatDuration(difference)}` : `${formatDuration(difference)} ago`;
};

export const formatUpdatedAgo = (timestamp: number, now: number): string => {
  const elapsed = Math.max(0, now - timestamp);
  if (elapsed < 5 * SECOND_MS) return 'just now';
  if (elapsed < MINUTE_MS) return `${Math.floor(elapsed / SECOND_MS)}s ago`;
  return `${formatDuration(elapsed)} ago`;
};
