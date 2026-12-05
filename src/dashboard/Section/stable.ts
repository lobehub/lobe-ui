import { stableClasses } from '@/utils/bem';

export const dashboardSectionClasses = stableClasses({
  block: 'dashboard-section',
  dataAttributes: ['variant'],
  elements: [
    'header',
    'heading',
    'title-row',
    'title',
    'eyebrow',
    'desc',
    'actions',
    'more',
    'body',
  ],
});
