import { signal } from 'nsh';

import { Text, type TextProps } from './layout';

// Preserve fractional advances between adjacent single-line labels. The native
// text box rounds its intrinsic width up to the next point.
export function InlineText(props: TextProps) {
  const correction = signal(0);
  return (
    <Text
      {...props}
      style={[{ marginRight: correction() }, props.style]}
      onTextLayout={(event) => {
        const { lines } = event;
        const width = lines[0]?.bounds.size.width ?? 0;
        const margin = lines.length === 1 ? width - Math.ceil(width) : 0;
        if (margin !== correction()) correction.set(margin);
        props.onTextLayout?.(event);
      }}
    />
  );
}
