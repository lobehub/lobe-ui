export type Locale = string;

type BuiltinTranslationResources = typeof import('./resources/en/agenda').default &
  typeof import('./resources/en/agentAvatar').default &
  typeof import('./resources/en/burger').default &
  typeof import('./resources/en/cards').default &
  typeof import('./resources/en/chat').default &
  typeof import('./resources/en/chipSelect').default &
  typeof import('./resources/en/citation').default &
  typeof import('./resources/en/colorPicker').default &
  typeof import('./resources/en/combobox').default &
  typeof import('./resources/en/common').default &
  typeof import('./resources/en/comparisonTable').default &
  typeof import('./resources/en/datePicker').default &
  typeof import('./resources/en/editableMessage').default &
  typeof import('./resources/en/emojiPicker').default &
  typeof import('./resources/en/form').default &
  typeof import('./resources/en/highlighter').default &
  typeof import('./resources/en/hotkey').default &
  typeof import('./resources/en/image').default &
  typeof import('./resources/en/messageModal').default &
  typeof import('./resources/en/modal').default &
  typeof import('./resources/en/progress').default &
  typeof import('./resources/en/qrCode').default &
  typeof import('./resources/en/rate').default &
  typeof import('./resources/en/sideNav').default &
  typeof import('./resources/en/table').default &
  typeof import('./resources/en/toc').default &
  typeof import('./resources/en/video').default;

export type TranslationKey = keyof BuiltinTranslationResources;

export type TranslationValue = string;

/**
 * A (partial) dictionary of translations.
 *
 * Note: it's intentionally Partial so feature-level modules can pass only their own keys as
 * fallback resources (e.g. `useTranslation(editableMessageMessages)`).
 */
export type TranslationResources = Partial<Record<TranslationKey, TranslationValue>>;

export type TranslationResourcesMap = TranslationResources[] | Record<string, TranslationResources>;

export type TranslationResourcesInput = TranslationResourcesMap | Promise<TranslationResourcesMap>;

export type I18nContextValue = {
  locale: Locale;
  t: (key: TranslationKey) => string;
};
