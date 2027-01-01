import { hashString } from '@/shared/utils/hash';
import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/shared/utils/time';

import { getFlightMinutes } from '../data/airports';
import type { Flight, FlightStatus } from '../types';
import { getDirection } from './boardFlights';

const WINDOW_BEFORE_NOW_MS = 8 * HOUR_MS;
const BOARDING_LEAD_MS = 40 * MINUTE_MS;
const GATE_CHANGE_LEAD_MS = 75 * MINUTE_MS;
const DELAY_MS = 45 * MINUTE_MS;
const GATE_CHANGE_FREQUENCY = 6;
const CANCELLATION_NOTICE_MS = 4 * HOUR_MS;
const DELAY_NOTICE_MS = 3 * HOUR_MS;

const projectScheduledTime = (scheduledTime: string, now: number): number => {
  const seed = Date.parse(scheduledTime);
  const windowStart = now - WINDOW_BEFORE_NOW_MS;
  return seed + Math.ceil((windowStart - seed) / DAY_MS) * DAY_MS;
};

const projectStatus = (flight: Flight, scheduled: number, now: number): FlightStatus => {
  if (flight.status === 'cancelled') {
    return now >= scheduled - CANCELLATION_NOTICE_MS ? 'cancelled' : 'on_time';
  }

  const isDelayed = flight.status === 'delayed';
  const expected = scheduled + (isDelayed ? DELAY_MS : 0);
  const isDelayAnnounced = isDelayed && now >= scheduled - DELAY_NOTICE_MS;
  const waitingStatus: FlightStatus = isDelayAnnounced ? 'delayed' : 'on_time';

  if (getDirection(flight) === 'arrivals') return now >= expected ? 'landed' : waitingStatus;

  const landing = expected + getFlightMinutes(flight.destination) * MINUTE_MS;
  if (now >= landing) return 'landed';
  if (now >= expected) return 'departed';
  if (now >= expected - BOARDING_LEAD_MS) return 'boarding';
  return waitingStatus;
};

const projectGate = (flight: Flight, scheduled: number, now: number): string => {
  const changesGate = hashString(flight.id) % GATE_CHANGE_FREQUENCY === 0;
  if (!changesGate || now < scheduled - GATE_CHANGE_LEAD_MS) return flight.gate;

  const match = /^([A-Z]+)(\d+)$/.exec(flight.gate);
  return match ? `${match[1]}${Number(match[2]) + 1}` : flight.gate;
};

export const simulateFlight = (flight: Flight, now: number): Flight => {
  const scheduled = projectScheduledTime(flight.scheduledTime, now);
  const status = projectStatus(flight, scheduled, now);
  const isDelayKnown =
    flight.status === 'delayed' && now >= scheduled - DELAY_NOTICE_MS && status !== 'cancelled';
  const { estimatedTime: _staleEstimate, ...rest } = flight;
  return {
    ...rest,
    status,
    gate: projectGate(flight, scheduled, now),
    scheduledTime: new Date(scheduled).toISOString(),
    ...(isDelayKnown ? { estimatedTime: new Date(scheduled + DELAY_MS).toISOString() } : undefined),
  };
};
