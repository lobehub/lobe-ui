import * as stylex from '@stylexjs/stylex';

import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/content.tsx` ImageGallery.
const styles = stylex.create({
  image: {
    transform: { 'default': null, ':hover': 'scale(1.03)' },
    transitionDuration: '500ms',
    transitionProperty: 'transform',
    transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  item: {
    borderColor: a2ui.line,
    borderRadius: 12,
    backgroundColor: a2ui.overlay2_5,
  },
});

export const imageGallerySkin: SkinRegistry['imageGallery'] = {
  props: { captionPlacement: 'overlay' },
  styles: () => ({
    image: styles.image,
    item: styles.item,
  }),
};
