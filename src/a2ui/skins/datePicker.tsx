import './datePicker.css';

import * as stylex from '@stylexjs/stylex';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import { plainClass } from '@/a2ui/internal/plainClass';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/inputs.tsx` DatePicker (an outline
// shadcn `Button` trigger, `h-8.5`, 13px, with a calendar icon and the date as "Thu, Nov 12, 2026")
// and shadcn `components/ui/popover.tsx` (a 10px panel on the elevated surface) holding the
// shadcn `Calendar`.
const styles = stylex.create({
  field: {
    display: 'flex',
  },
  icon: {
    flexShrink: 0,
    color: a2ui.fgMuted,
  },
  input: {
    fieldSizing: 'content',
  },
  label: {
    overflow: 'hidden',
    color: a2ui.fg90,
    cursor: 'default',
    fontSize: 12.5,
    textOverflow: 'ellipsis',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  popup: {
    '--lobe-picker-panel-bg': a2ui.surface2,
    '--lobe-picker-panel-radius': '10px',
    '--lobe-picker-panel-shadow': `${a2ui.shadowMd}, 0 0 0 1px ${a2ui.fg10}`,
  },
  root: {
    '--lobe-picker-input-numeric': 'normal',
    '--lobe-picker-placeholder-color': a2ui.fgMuted,
    'borderColor': a2ui.input,
    'borderRadius': 10,
    'borderStyle': 'solid',
    'borderWidth': 1,
    'gap': 8,
    'paddingBlock': 0,
    'paddingInline': 10,
    'transition': 'background-color 150ms, border-color 150ms, box-shadow 150ms',
    'alignItems': 'center',
    'backgroundColor': { 'default': 'transparent', ':hover:not(:has(input:disabled))': a2ui.muted },
    'boxShadow': { 'default': null, ':focus-within:not([data-open])': `0 0 0 3px ${a2ui.ring}` },
    'boxSizing': 'border-box',
    'color': a2ui.fg,
    'cursor': { 'default': 'pointer', ':has(input:disabled)': 'not-allowed' },
    'display': 'flex',
    'fontSize': 13,
    'fontWeight': 400,
    'lineHeight': 1.5,
    'opacity': { 'default': null, ':has(input:disabled)': 0.5 },
    'height': 34,
    'minWidth': 0,
    'width': '100%',
  },
});

const isSingleDate = ({
  multiple,
  picker,
  showTime,
}: {
  multiple?: boolean;
  picker?: string;
  showTime?: unknown;
}) => (picker ?? 'date') === 'date' && !multiple && !showTime;

const calendarIcon = <CalendarDays aria-hidden size={14} {...stylex.props(styles.icon)} />;

const calendarPanel = plainClass('lobe-picker-a2ui');

const slots = {
  field: [a2uiStyles.base, styles.field],
  input: styles.input,
  label: styles.label,
  popup: [a2uiStyles.base, styles.popup, calendarPanel],
  root: styles.root,
};

export const datePickerSkin: SkinRegistry['datePicker'] = {
  props: (props) =>
    isSingleDate(props)
      ? {
          allowClear: false,
          fixedWeeks: false,
          format: 'ddd, MMM D, YYYY',
          locale: { lang: { monthFormat: 'MMMM YYYY' } },
          nextIcon: <ChevronRight aria-hidden size={16} />,
          prefix: calendarIcon,
          previewValue: false,
          prevIcon: <ChevronLeft aria-hidden size={16} />,
          suffixIcon: null,
          variant: 'outlined',
        }
      : {},
  styles: (props) => (isSingleDate(props) ? slots : {}),
};
