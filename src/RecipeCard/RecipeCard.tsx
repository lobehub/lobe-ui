'use client';

import clsx from 'clsx';
import { ChefHat, Clock, Users } from 'lucide-react';
import { Fragment, memo, useCallback, useState } from 'react';

import { Checkbox, type CheckboxProps } from '@/Checkbox';
import cardsMessages from '@/i18n/resources/en/cards';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';

import CoverImage from './CoverImage';
import { recipeCardClasses } from './stable';
import { styles } from './style';
import type { RecipeCardChip, RecipeCardProps } from './type';

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` RecipeCard.
const RecipeCard = memo<RecipeCardProps>((rawProps) => {
  const [props, skin] = useSkin('recipeCard', rawProps);
  const {
    checkboxRender,
    checked: checkedProp,
    chipRender,
    className,
    classNames,
    defaultChecked,
    difficulty,
    image,
    ingredients: ingredientsProp,
    onCheckedChange,
    ref,
    servings,
    steps: stepsProp,
    style,
    styles: customStyles,
    tags: tagsProp,
    texts,
    time,
    title,
    ...rest
  } = props;
  const { t } = useTranslation(cardsMessages);
  const ingredients = (ingredientsProp ?? []).filter((s) => typeof s === 'string');
  const steps = (stepsProp ?? []).filter((s) => typeof s === 'string');
  const tags = (tagsProp ?? []).filter((tag) => typeof tag === 'string' && tag);

  const [innerChecked, setInnerChecked] = useState<number[]>(() => defaultChecked ?? []);
  const checked = new Set(checkedProp ?? innerChecked);
  const toggle = useCallback(
    (index: number) => {
      const next = new Set(checkedProp ?? innerChecked);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      const list = [...next].sort((a, b) => a - b);
      if (checkedProp === undefined) setInnerChecked(list);
      onCheckedChange?.(list);
    },
    [checkedProp, innerChecked, onCheckedChange],
  );
  const doneCount = ingredients.filter((_, i) => checked.has(i)).length;

  const chips: RecipeCardChip[] = [
    time ? { icon: <Clock aria-hidden size={12} />, kind: 'meta' as const, label: time } : null,
    typeof servings === 'number'
      ? {
          icon: <Users aria-hidden size={12} />,
          kind: 'meta' as const,
          label: (texts?.servings ?? t('recipeCard.servings')).replace('{count}', String(servings)),
        }
      : null,
    difficulty
      ? { icon: <ChefHat aria-hidden size={12} />, kind: 'meta' as const, label: difficulty }
      : null,
    ...tags.map((tag) => ({ kind: 'tag' as const, label: tag })),
  ].filter((chip) => chip !== null);

  return (
    <div
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.root, skin.root],
        clsx(recipeCardClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      {image ? (
        <div
          {...styleProps(
            styles.cover,
            clsx(recipeCardClasses('cover'), classNames?.cover),
            customStyles?.cover,
          )}
        >
          <CoverImage alt={typeof title === 'string' ? title : ''} src={image} />
          <div {...styleProps(styles.coverFade)} />
        </div>
      ) : null}
      <div
        {...styleProps(
          [styles.header, image ? styles.headerWithCover : styles.headerNoCover],
          clsx(recipeCardClasses('header'), classNames?.header),
          customStyles?.header,
        )}
      >
        <span {...styleProps([styles.title, skin.title], recipeCardClasses('title'))}>{title}</span>
        {chips.length > 0 ? (
          <div {...styleProps(styles.chips, recipeCardClasses('chips'))}>
            {chips.map((chip) => (
              <Fragment key={`${chip.kind}-${chip.label}`}>
                {chipRender ? (
                  chipRender(chip)
                ) : chip.kind === 'tag' ? (
                  <Tag className={recipeCardClasses('tag')} color="purple">
                    {chip.label}
                  </Tag>
                ) : (
                  <Tag className={recipeCardClasses('chip')} icon={chip.icon}>
                    {chip.label}
                  </Tag>
                )}
              </Fragment>
            ))}
          </div>
        ) : null}
      </div>
      <div {...styleProps(styles.content, recipeCardClasses('content'))}>
        <div
          {...styleProps(
            styles.column,
            clsx(recipeCardClasses('ingredients'), classNames?.ingredients),
            customStyles?.ingredients,
          )}
        >
          <div {...styleProps(styles.sectionHead)}>
            <span {...styleProps([styles.label, skin.label])}>
              {texts?.ingredients ?? t('recipeCard.ingredients')}
            </span>
            <span {...styleProps([styles.count, skin.count], recipeCardClasses('count'))}>
              {doneCount}/{ingredients.length}
            </span>
          </div>
          <div
            aria-hidden
            {...styleProps([styles.progress, skin.progress], recipeCardClasses('progress'))}
          >
            <div
              {...styleProps([styles.progressBar, skin.progressBar], undefined, {
                width: `${ingredients.length > 0 ? (doneCount / ingredients.length) * 100 : 0}%`,
              })}
            />
          </div>
          <ul {...styleProps(styles.list)}>
            {ingredients.map((ingredient, i) => {
              const isDone = checked.has(i);
              const checkboxProps: CheckboxProps = {
                checked: isDone,
                onChange: () => toggle(i),
                style: { flexShrink: 0, marginTop: 3 },
              };
              return (
                <li key={i}>
                  <label
                    data-checked={isDone || undefined}
                    {...styleProps(
                      [styles.ingredient, skin.ingredient],
                      recipeCardClasses('ingredient'),
                    )}
                  >
                    {checkboxRender ? (
                      checkboxRender(checkboxProps, { checked: isDone, index: i })
                    ) : (
                      <Checkbox {...checkboxProps} />
                    )}
                    <span
                      {...styleProps([
                        styles.ingredientText,
                        isDone && styles.done,
                        skin.ingredientText,
                      ])}
                    >
                      {ingredient}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
        <div
          {...styleProps(
            styles.column,
            clsx(recipeCardClasses('steps'), classNames?.steps),
            customStyles?.steps,
          )}
        >
          <span {...styleProps([styles.label, skin.label])}>
            {texts?.steps ?? t('recipeCard.steps')}
          </span>
          <ol {...styleProps(styles.steps)}>
            {steps.map((step, i) => (
              <li key={i} {...styleProps(styles.step, recipeCardClasses('step'))}>
                <span
                  {...styleProps(
                    [styles.stepNumber, skin.stepNumber],
                    recipeCardClasses('step-number'),
                  )}
                >
                  {i + 1}
                </span>
                <span {...styleProps([styles.stepText, skin.stepText])}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
});

RecipeCard.displayName = 'RecipeCard';

export default RecipeCard;
