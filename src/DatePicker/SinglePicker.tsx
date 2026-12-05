'use client';

import clsx from 'clsx';
import { X } from 'lucide-react';
import { useId } from 'react';

import Icon from '@/Icon';
import FieldFrame from '@/internal/FieldFrame';
import { useSkin } from '@/styles/skin';

import RcPicker from './core';
import type { GenerateConfig } from './core/generate';
import type { PickerMode } from './core/interface';
import { normalizeLegacyDateProps } from './legacyDate';
import { usePickerLocale } from './locale';
import { datePickerClasses } from './stable';
import { fieldStyles, PREFIX_CLS } from './style';
import type { GeneratedDatePicker, PickerProps, SinglePickerComponent } from './type';
import { usePanelKeyboard } from './usePanelKeyboard';
import { usePickerShared, withDefault } from './usePickerShared';
import { usePresetActive } from './usePresetActive';

const defaultRemoveIcon = <Icon icon={X} size={10} style={{ strokeWidth: 3 }} />;

const generateSinglePicker = <DateType extends object>(
  generateConfig: GenerateConfig<DateType>,
) => {
  const getPicker = (presetPicker?: PickerMode, displayName = 'DatePicker') => {
    const Picker = (inputProps: PickerProps<DateType, any>) => {
      const [skinnedProps, skin] = useSkin('datePicker', {
        ...inputProps,
        picker: presetPicker ?? inputProps.picker,
      });
      const props = normalizeLegacyDateProps(
        skinnedProps as PickerProps<DateType, any>,
        generateConfig,
      );
      const autoId = useId();
      const {
        allowClear,
        cellRender,
        changeOnBlur,
        className,
        clearIcon,
        classNames,
        components,
        dateRender,
        defaultOpen,
        defaultPickerValue,
        defaultValue,
        dropdownClassName,
        direction,
        getPopupContainer,
        locale: localeOverride,
        maxDate,
        minDate,
        mode,
        monthCellRender,
        multiple,
        needConfirm,
        nextIcon,
        onKeyDown,
        onCalendarChange,
        onChange,
        onFocus,
        onOk,
        onOpenChange,
        onPanelChange,
        onPickerValueChange,
        open,
        picker: pickerProp,
        pickerValue,
        placeholder,
        popupClassName,
        popupStyle,
        prevIcon,
        ref,
        removeIcon,
        renderExtraFooter,
        rootClassName,
        shadow,
        size,
        status,
        styles,
        suffixIcon,
        superNextIcon,
        superPrevIcon,
        value,
        variant,
        label,
        ...rest
      } = props;
      const inputId = rest.id ?? (label == null ? undefined : autoId);
      const picker = presetPicker ?? pickerProp ?? 'date';
      const { locale, placeholder: defaultPlaceholder } = usePickerLocale(localeOverride);
      const keyboard = usePanelKeyboard({
        cellRender,
        dateRender,
        defaultOpen,
        defaultPickerValue,
        defaultValue,
        direction,
        generateConfig,
        mode,
        monthCellRender,
        onChange,
        onFocus,
        onOpenChange,
        onPanelChange,
        onPickerValueChange,
        open,
        picker,
        pickerValue,
        value,
      });
      const shared = usePickerShared({
        stable: datePickerClasses,
        allowClear,
        changeOnBlur,
        className,
        clearIcon,
        classNames,
        components,
        defaultOpen,
        dropdownClassName,
        generateConfig,
        getPopupContainer,
        maxDate,
        minDate,
        needConfirm,
        nextIcon,
        onKeyDown,
        onOpenChange: keyboard.onOpenChange,
        open,
        picker,
        popupClassName,
        popupStyle,
        prevIcon,
        rootClassName: clsx(keyboard.scopeClassName, rootClassName),
        semanticProps: props,
        shadow,
        skin,
        size,
        status,
        styles,
        suffixIcon,
        superNextIcon,
        superPrevIcon,
        variant,
      });

      const presetActive = usePresetActive(
        (rest as any).presets,
        multiple ? undefined : value,
        multiple ? undefined : defaultValue,
      );

      const node = (
        <RcPicker<DateType>
          {...rest}
          {...shared}
          cellRender={keyboard.cellRender}
          presets={presetActive.presets as any}
          // No footer row by default: Today / Now only when asked for (showNow or the
          // deprecated showToday); showTime + needConfirm still shows OK.
          dateRender={dateRender}
          defaultPickerValue={defaultPickerValue as any}
          defaultValue={defaultValue ?? undefined}
          direction={direction}
          id={inputId}
          locale={locale.lang}
          mode={mode as any}
          monthCellRender={monthCellRender}
          multiple={multiple}
          picker={picker}
          pickerValue={keyboard.pickerValue}
          placeholder={placeholder ?? defaultPlaceholder(picker)}
          ref={ref}
          removeIcon={withDefault(removeIcon, defaultRemoveIcon)}
          renderExtraFooter={renderExtraFooter}
          showNow={(rest as any).showNow ?? (rest as any).showToday ?? false}
          value={value as any}
          classNames={
            multiple
              ? {
                  ...shared.classNames,
                  popup: {
                    ...shared.classNames.popup,
                    root: clsx(shared.classNames.popup.root, `${PREFIX_CLS}-dropdown-multiple`),
                  },
                }
              : shared.classNames
          }
          onCalendarChange={onCalendarChange as any}
          onFocus={keyboard.onFocus}
          onOk={onOk as any}
          onPanelChange={keyboard.onPanelChange}
          onPickerValueChange={keyboard.onPickerValueChange}
          onChange={(...args: any[]) => {
            presetActive.track(args[0]);
            (keyboard.onChange as any)(...args);
          }}
        />
      );

      if (label == null) return node;
      return (
        <FieldFrame
          className={datePickerClasses('field')}
          htmlFor={inputId}
          label={label}
          labelClassName={datePickerClasses('label')}
          labelSkin={skin.label}
          skin={[fieldStyles.field, skin.field]}
        >
          {node}
        </FieldFrame>
      );
    };
    Picker.displayName = displayName;
    return Picker as SinglePickerComponent<DateType, any>;
  };

  return {
    DatePicker: getPicker() as GeneratedDatePicker<DateType>,
    MonthPicker: getPicker('month', 'MonthPicker'),
    QuarterPicker: getPicker('quarter', 'QuarterPicker'),
    TimePicker: getPicker('time', 'TimePicker'),
    WeekPicker: getPicker('week', 'WeekPicker'),
    YearPicker: getPicker('year', 'YearPicker'),
  };
};

export default generateSinglePicker;
