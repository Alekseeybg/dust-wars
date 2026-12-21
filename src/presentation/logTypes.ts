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

/** Older saves predate explicit categories; only their trade messages need inference. */
export function logCategory(entry: LogEntry): LogCategory {
  return (
    entry.category ?? (/^(Bought|Sold) /.test(entry.segments[0]?.text ?? '') ? 'trade' : 'event')
  );
}
