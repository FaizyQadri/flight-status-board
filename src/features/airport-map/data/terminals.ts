export type TerminalId = 'T1' | 'T2' | 'T3';

export interface Terminal {
  id: TerminalId;
  name: string;
  concourses: readonly string[];
  marker: { x: number; y: number };
}

export const TERMINALS: readonly Terminal[] = [
  { id: 'T1', name: 'Terminal 1', concourses: ['D'], marker: { x: 80, y: 218 } },
  { id: 'T2', name: 'Terminal 2', concourses: ['F'], marker: { x: 262, y: 44 } },
  { id: 'T3', name: 'Terminal 3', concourses: ['A', 'B', 'C'], marker: { x: 232, y: 218 } },
];

export interface Concourse {
  id: string;
  terminalId: TerminalId;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CONCOURSES: readonly Concourse[] = [
  { id: 'D', terminalId: 'T1', x: 40, y: 128, width: 80, height: 26 },
  { id: 'C', terminalId: 'T3', x: 142, y: 128, width: 52, height: 26 },
  { id: 'B', terminalId: 'T3', x: 206, y: 128, width: 52, height: 26 },
  { id: 'A', terminalId: 'T3', x: 270, y: 128, width: 52, height: 26 },
  { id: 'F', terminalId: 'T2', x: 176, y: 32, width: 60, height: 24 },
];
