import { Flexbox } from 'lobe-ui';
import type { JSX } from 'nsh';

// Both the browser and the GPUI host mount the example in this exact content box.
export function PreviewContent(props: {
  children: JSX.Element;
  width: number;
  onHeight?: (height: number) => void;
}) {
  return (
    <Flexbox
      padding={props.width < 480 ? 16 : 28}
      style={{ maxWidth: 620, flexShrink: 0 }}
      testID="content"
      web={{ element: 'main' }}
      width="100%"
      onLayout={({ bounds }) => props.onHeight?.(Math.ceil(bounds.size.height))}
    >
      {props.children}
    </Flexbox>
  );
}
