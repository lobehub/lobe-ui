import { stableClasses } from '@/utils/bem';

export const citationClasses = stableClasses({
  block: 'citation',
  dataAttributes: ['open'],
  elements: ['marker', 'card', 'source', 'title', 'snippet', 'link'],
});
