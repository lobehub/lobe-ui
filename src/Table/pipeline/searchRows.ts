import { isValidElement } from 'react';

const recordMatches = (value: unknown, query: string, depth = 0): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string' || typeof value === 'number')
    return String(value).toLowerCase().includes(query);
  if (depth < 3 && typeof value === 'object' && !isValidElement(value))
    return Object.values(value).some((item) => recordMatches(item, query, depth + 1));
  return false;
};

export const searchRows = <T>(rows: readonly T[], query: string): T[] =>
  rows.filter((record) => recordMatches(record, query));
