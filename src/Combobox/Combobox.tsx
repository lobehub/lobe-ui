'use client';

import { Popover as BasePopover } from '@base-ui/react/popover';
import clsx from 'clsx';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { type KeyboardEvent, memo, useEffect, useId, useMemo, useRef, useState } from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import comboboxMessages from '@/i18n/resources/en/combobox';
import { useTranslation } from '@/i18n/useTranslation';
import { PopoverPortal, PopoverPositioner } from '@/Popover/atoms';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { comboboxClasses } from './stable';
import { styles } from './style';
import type { ComboboxOption, ComboboxProps } from './type';

const toOption = (option: string | ComboboxOption): ComboboxOption =>
  typeof option === 'string' ? { value: option } : option;

const searchText = (option: ComboboxOption) =>
  [typeof option.label === 'string' ? option.label : '', option.value, option.keywords ?? '']
    .join(' ')
    .toLowerCase();

// Adapted from the CopilotKit generative UI playground (MIT), `renderers/inputs.tsx` Combobox
// (shadcn `Popover` + cmdk `Command`).
const Combobox = memo<ComboboxProps>((rawProps) => {
  const [props, skin] = useSkin('combobox', rawProps);
  const {
    className,
    classNames,
    defaultOpen,
    defaultValue,
    disabled,
    id: idProp,
    label,
    onChange,
    onOpenChange,
    open: openProp,
    options,
    placeholder,
    ref,
    style,
    styles: customStyles,
    texts,
    value,
  } = props;
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-list`;
  const { t } = useTranslation(comboboxMessages);
  const [current, setCurrent] = useControlledState<string | undefined>(undefined, {
    defaultValue,
    value,
  });
  const [open, setOpen] = useControlledState(false, {
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    value: openProp,
  });
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => options.map(toOption), [options]);
  const selected = items.find((item) => item.value === current);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((item) => searchText(item).includes(q)) : items;
  }, [items, query]);

  // Like cmdk: the first match is active whenever the list or the search changes.
  useEffect(() => setActive(0), [query, open]);
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const handleOpenChange = (next: boolean) => {
    if (next) setQuery('');
    setOpen(next);
  };

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    setCurrent(option.value);
    onChange?.(option.value, option);
    setOpen(false);
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (visible.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (index + step + visible.length) % visible.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = visible[active];
      if (option) pick(option);
    }
  };

  const trigger = (
    <button
      aria-controls={open ? listId : undefined}
      aria-expanded={open}
      disabled={disabled}
      id={id}
      role="combobox"
      type="button"
      {...styleProps(
        [styles.trigger, skin.trigger],
        clsx(comboboxClasses('trigger'), classNames?.trigger),
        customStyles?.trigger,
      )}
    >
      <span
        data-placeholder={selected ? undefined : ''}
        {...styleProps(
          [styles.truncate, !selected && styles.placeholder, skin.value],
          comboboxClasses('value'),
        )}
      >
        {selected
          ? (selected.label ?? selected.value)
          : (placeholder ?? texts?.placeholder ?? t('combobox.placeholder'))}
      </span>
      <ChevronsUpDown aria-hidden size={14} {...styleProps(styles.chevron)} />
    </button>
  );

  return (
    <div
      ref={ref}
      {...styleProps(
        [styles.root, skin.root],
        clsx(comboboxClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      {label != null && (
        <label
          htmlFor={id}
          {...styleProps(
            [styles.label, skin.label],
            clsx(comboboxClasses('label'), classNames?.label),
            customStyles?.label,
          )}
        >
          {label}
        </label>
      )}
      <BasePopover.Root modal={false} open={open} onOpenChange={handleOpenChange}>
        <BasePopover.Trigger render={trigger} />
        <PopoverPortal>
          <PopoverPositioner align="start" side="bottom" sideOffset={4}>
            <BasePopover.Popup
              finalFocus={false}
              {...styleProps(
                [styles.popup, skin.popup],
                clsx(comboboxClasses('popup'), classNames?.popup),
                { minWidth: 208, width: 'var(--anchor-width)', ...customStyles?.popup },
              )}
            >
              <div {...styleProps(styles.command)}>
                <div {...styleProps(styles.searchWrap)}>
                  <div {...styleProps([styles.search, skin.search], comboboxClasses('search'))}>
                    <Search aria-hidden size={16} {...styleProps(styles.searchIcon)} />
                    <input
                      autoFocus
                      aria-autocomplete="list"
                      aria-controls={listId}
                      placeholder={texts?.search ?? t('combobox.search')}
                      value={query}
                      aria-activedescendant={
                        visible[active] ? `${id}-option-${visible[active].value}` : undefined
                      }
                      {...styleProps([styles.searchInput, skin.searchInput])}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={onSearchKeyDown}
                    />
                  </div>
                </div>
                <div
                  id={listId}
                  ref={listRef}
                  role="listbox"
                  {...styleProps(styles.list, comboboxClasses('list'))}
                >
                  {visible.length === 0 ? (
                    <div {...styleProps([styles.empty, skin.empty], comboboxClasses('empty'))}>
                      {texts?.empty ?? t('combobox.empty')}
                    </div>
                  ) : (
                    <div {...styleProps(styles.group)}>
                      {visible.map((option, index) => {
                        const checked = option.value === current;
                        const isActive = index === active;
                        return (
                          <div
                            aria-disabled={option.disabled || undefined}
                            aria-selected={checked}
                            data-index={index}
                            id={`${id}-option-${option.value}`}
                            key={option.value}
                            role="option"
                            {...toDataAttributes({ active: isActive, checked })}
                            {...styleProps(
                              [
                                styles.item,
                                isActive && styles.itemActive,
                                option.disabled && styles.itemDisabled,
                                skin.item,
                              ],
                              clsx(comboboxClasses('item'), classNames?.item),
                              customStyles?.item,
                            )}
                            onClick={() => pick(option)}
                            onMouseMove={() => !isActive && setActive(index)}
                          >
                            <span {...styleProps(styles.truncate)}>
                              {option.label ?? option.value}
                            </span>
                            <Check
                              aria-hidden
                              size={16}
                              {...styleProps(
                                [styles.check, checked && styles.checkOn],
                                comboboxClasses('check'),
                              )}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </BasePopover.Popup>
          </PopoverPositioner>
        </PopoverPortal>
      </BasePopover.Root>
    </div>
  );
});

Combobox.displayName = 'Combobox';

export default Combobox;
