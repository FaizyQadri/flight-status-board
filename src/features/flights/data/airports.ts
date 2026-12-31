export interface Airport {
  code: string;
  city: string;
  name: string;
  flightMinutesFromHome: number;
}

const AIRPORTS: readonly Airport[] = [
  { code: 'DXB', city: 'Dubai', name: 'Dubai International', flightMinutesFromHome: 0 },
  { code: 'CMB', city: 'Colombo', name: 'Bandaranaike International', flightMinutesFromHome: 265 },
  { code: 'KHI', city: 'Karachi', name: 'Jinnah International', flightMinutesFromHome: 125 },
  { code: 'DEL', city: 'Delhi', name: 'Indira Gandhi International', flightMinutesFromHome: 195 },
  {
    code: 'BOM',
    city: 'Mumbai',
    name: 'Chhatrapati Shivaji Maharaj International',
    flightMinutesFromHome: 185,
  },
  {
    code: 'HYD',
    city: 'Hyderabad',
    name: 'Rajiv Gandhi International',
    flightMinutesFromHome: 215,
  },
  { code: 'MLE', city: 'Malé', name: 'Velana International', flightMinutesFromHome: 250 },
  { code: 'KTM', city: 'Kathmandu', name: 'Tribhuvan International', flightMinutesFromHome: 250 },
  {
    code: 'DAC',
    city: 'Dhaka',
    name: 'Hazrat Shahjalal International',
    flightMinutesFromHome: 285,
  },
  { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', flightMinutesFromHome: 290 },
  { code: 'BEG', city: 'Belgrade', name: 'Nikola Tesla', flightMinutesFromHome: 345 },
  { code: 'PRG', city: 'Prague', name: 'Václav Havel', flightMinutesFromHome: 385 },
  { code: 'KRK', city: 'Kraków', name: 'John Paul II International', flightMinutesFromHome: 375 },
  { code: 'BUD', city: 'Budapest', name: 'Ferenc Liszt International', flightMinutesFromHome: 355 },
  { code: 'CAI', city: 'Cairo', name: 'Cairo International', flightMinutesFromHome: 240 },
  { code: 'ADD', city: 'Addis Ababa', name: 'Bole International', flightMinutesFromHome: 245 },
  {
    code: 'ZNZ',
    city: 'Zanzibar',
    name: 'Abeid Amani Karume International',
    flightMinutesFromHome: 325,
  },
  { code: 'RUH', city: 'Riyadh', name: 'King Khalid International', flightMinutesFromHome: 120 },
  { code: 'JED', city: 'Jeddah', name: 'King Abdulaziz International', flightMinutesFromHome: 185 },
  { code: 'KWI', city: 'Kuwait City', name: 'Kuwait International', flightMinutesFromHome: 110 },
  { code: 'BAH', city: 'Bahrain', name: 'Bahrain International', flightMinutesFromHome: 75 },
  { code: 'DOH', city: 'Doha', name: 'Hamad International', flightMinutesFromHome: 75 },
  { code: 'MCT', city: 'Muscat', name: 'Muscat International', flightMinutesFromHome: 70 },
  { code: 'AMM', city: 'Amman', name: 'Queen Alia International', flightMinutesFromHome: 205 },
  { code: 'TBS', city: 'Tbilisi', name: 'Shota Rustaveli', flightMinutesFromHome: 205 },
  { code: 'GYD', city: 'Baku', name: 'Heydar Aliyev International', flightMinutesFromHome: 180 },
  { code: 'SOF', city: 'Sofia', name: 'Vasil Levski', flightMinutesFromHome: 325 },
];

const airportsByCode = new Map(AIRPORTS.map((airport) => [airport.code, airport]));

const DEFAULT_FLIGHT_MINUTES = 240;

export const findAirport = (code: string): Airport | undefined => airportsByCode.get(code);

export const getAirportCity = (code: string): string => findAirport(code)?.city ?? code;

export const getFlightMinutes = (code: string): number =>
  findAirport(code)?.flightMinutesFromHome ?? DEFAULT_FLIGHT_MINUTES;
