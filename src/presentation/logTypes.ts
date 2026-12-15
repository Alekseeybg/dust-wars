export type LogKind = 'info' | 'good' | 'bad';
export type LogCategory = 'trade' | 'event' | 'market';

export type LogColor =
  | 'gold'
  | 'gold-soft'
  | 'forest'
  | 'forest-soft'
  | 'wine'
  | 'wine-soft'
  | 'violet'
  | 'text'
  | 'muted'
  | 'muted-2';

export interface LogSegment {
  text: string;
  bold?: boolean;
  color?: LogColor;
}

export interface LogEntry {
  day: number;
  kind: LogKind;
  /** Optional for compatibility with existing saved games. */
  category?: LogCategory;
  segments: LogSegment[];
}
