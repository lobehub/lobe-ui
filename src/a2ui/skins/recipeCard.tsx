import * as stylex from '@stylexjs/stylex';

import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { Checkbox } from '@/Checkbox';
import { recipeCardClasses } from '@/RecipeCard/stable';
import { type Skin, SkinProvider, type SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/domain.tsx` RecipeCard.
const styles = stylex.create({
  count: {
    color: a2ui.fgMuted,
    fontSize: 11,
  },
  ingredient: {
    borderRadius: 6,
  },
  ingredientText: {
    fontSize: 13,
    lineHeight: 1.375,
  },
  progress: {
    backgroundColor: a2ui.overlay6,
  },
  progressBar: {
    backgroundColor: 'var(--lobe-purple-8)',
  },
  root: {
    fontSize: null,
  },
  stepNumber: {
    borderWidth: 1,
    fontSize: 10.5,
    fontWeight: 600,
  },
  stepText: {
    color: a2ui.fg85,
    fontSize: 13,
    lineHeight: 1.625,
  },
  title: {
    color: null,
    fontSize: 16,
    letterSpacing: '-0.025em',
  },
});

// The playground's checklist is the plain square box with the stronger input hairline, not the
// standard-catalog CheckBox the a2ui skin gives every other Checkbox.
const plainCheckbox: Skin = { checkbox: undefined };

export const recipeCardSkin: SkinRegistry['recipeCard'] = {
  props: {
    checkboxRender: (props, { checked }) => (
      <SkinProvider skin={plainCheckbox}>
        <Checkbox
          {...props}
          style={{ ...props.style, marginTop: 1 }}
          styles={checked ? undefined : { checkbox: { borderColor: 'var(--lobe-color-border)' } }}
        />
      </SkinProvider>
    ),
    chipRender: ({ icon, kind, label }) => (
      <span
        {...styleProps(
          [domainStyles.chip, kind === 'tag' && a2uiToneSoft.accent],
          recipeCardClasses(kind === 'tag' ? 'tag' : 'chip'),
        )}
      >
        {icon}
        {label}
      </span>
    ),
  },
  styles: () => ({
    count: styles.count,
    ingredient: styles.ingredient,
    ingredientText: styles.ingredientText,
    label: a2uiStyles.label,
    progress: styles.progress,
    progressBar: styles.progressBar,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    stepNumber: [styles.stepNumber, a2uiToneSoft.accent],
    stepText: styles.stepText,
    title: styles.title,
  }),
};
