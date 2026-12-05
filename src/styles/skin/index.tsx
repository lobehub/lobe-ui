'use client';

import type * as stylex from '@stylexjs/stylex';
import { createContext, type ReactNode, use, useMemo } from 'react';

import type { AccordionRootProps } from '@/Accordion/type';
import type { AgendaProps } from '@/Agenda/type';
import type { AlertProps } from '@/Alert/type';
import type { AvatarGroupProps } from '@/Avatar/type';
import type { ButtonGroupProps } from '@/ButtonGroup/type';
import type { CarouselProps } from '@/Carousel/type';
import type { CheckboxProps } from '@/Checkbox/type';
import type { ChipSelectProps } from '@/ChipSelect/type';
import type { CitationProps } from '@/Citation/type';
import type { ComboboxProps } from '@/Combobox/type';
import type { ComparisonTableProps } from '@/ComparisonTable/type';
import type { MetricStripProps } from '@/dashboard/MetricStrip/type';
import type { SectionProps } from '@/dashboard/Section/type';
import type { StatCardProps } from '@/dashboard/StatCard/type';
import type { SurfaceProps } from '@/dashboard/Surface/type';
import type { PickerProps } from '@/DatePicker/type';
import type { DescriptionsProps } from '@/Descriptions/type';
import type { EmptyProps } from '@/Empty/type';
import type { EntityCardProps } from '@/EntityCard/type';
import type { EventCardProps } from '@/EventCard/type';
import type { FollowUpProps } from '@/FollowUp/type';
import type { FormProps } from '@/FormKit/type';
import type { HighlighterProps } from '@/Highlighter/type';
import type { ImageGalleryProps } from '@/ImageGallery/type';
import type { ImageGridProps } from '@/ImageGrid/type';
import type { InputProps, TextAreaProps } from '@/Input/type';
import type { ListProps } from '@/List/type';
import type { MathFormulaProps } from '@/MathFormula/type';
import type { PopoverProps } from '@/Popover/type';
import type { ProfileCardProps } from '@/ProfileCard/type';
import type { ProgressProps } from '@/Progress/type';
import type { RadioGroupProps, RadioProps } from '@/Radio/type';
import type { RateProps } from '@/Rate/type';
import type { ReceiptCardProps } from '@/ReceiptCard/type';
import type { RecipeCardProps } from '@/RecipeCard/type';
import type { SegmentedProps } from '@/Segmented/type';
import type { SelectProps } from '@/Select/type';
import type { SkeletonProps } from '@/Skeleton/type';
import type { SliderProps } from '@/Slider/type';
import type { StepsProps } from '@/Steps/type';
import type { SwitchProps } from '@/Switch/type';
import type { TableProps } from '@/Table/type';
import type { TagProps } from '@/Tag/type';
import type { TooltipProps } from '@/Tooltip/type';
import type { VideoEmbedProps } from '@/VideoEmbed/type';
import type { WeatherCardProps } from '@/WeatherCard/type';

export type SkinStyle = stylex.StyleXArray<
  | stylex.CompiledStyles
  | boolean
  | null
  | undefined
  | Readonly<[stylex.CompiledStyles, stylex.InlineStyles]>
>;

/**
 * How one component looks under a skin: default props (the caller's own props always win) and
 * StyleX styles per part, merged after the component's own so they override it property by
 * property.
 */
export interface ComponentSkin<P, Slot extends string> {
  props?: Partial<P> | ((props: P) => Partial<P>);
  styles?: (props: P) => Partial<Record<Slot, SkinStyle>>;
}

export type FieldSkinSlot = 'field' | 'label';

export type MetricSkinSlot =
  | 'cell'
  | 'head'
  | 'label'
  | 'action'
  | 'mark'
  | 'value'
  | 'foot'
  | 'delta'
  | 'deltaIcon'
  | 'hint'
  | 'chart';

export interface SkinRegistry {
  accordion: ComponentSkin<
    AccordionRootProps,
    'root' | 'item' | 'header' | 'trigger' | 'indicator' | 'panel' | 'content' | 'action'
  >;
  agenda: ComponentSkin<
    AgendaProps,
    | 'root'
    | 'header'
    | 'title'
    | 'day'
    | 'weekday'
    | 'dayNumber'
    | 'month'
    | 'empty'
    | 'event'
    | 'time'
    | 'eventTitle'
    | 'speaker'
    | 'description'
    | 'location'
  >;
  alert: ComponentSkin<
    AlertProps,
    'root' | 'icon' | 'content' | 'title' | 'description' | 'action' | 'close'
  >;
  avatarGroup: ComponentSkin<
    AvatarGroupProps,
    'root' | 'avatar' | 'avatarContent' | 'count' | 'countContent' | 'label'
  >;
  buttonGroup: ComponentSkin<ButtonGroupProps, 'root' | 'field' | 'label' | 'group' | 'item'>;
  carousel: ComponentSkin<
    CarouselProps,
    'root' | 'viewport' | 'track' | 'slide' | 'arrow' | 'dots' | 'dot'
  >;
  checkbox: ComponentSkin<CheckboxProps, 'wrapper' | 'control' | 'checkbox' | 'indicator' | 'icon'>;
  chipSelect: ComponentSkin<
    ChipSelectProps,
    'root' | 'head' | 'label' | 'count' | 'chips' | 'chip'
  >;
  citation: ComponentSkin<
    CitationProps,
    'root' | 'marker' | 'card' | 'source' | 'title' | 'snippet' | 'link'
  >;
  combobox: ComponentSkin<
    ComboboxProps,
    'root' | 'label' | 'trigger' | 'value' | 'popup' | 'search' | 'searchInput' | 'item' | 'empty'
  >;
  comparisonTable: ComponentSkin<
    ComparisonTableProps,
    | 'root'
    | 'title'
    | 'table'
    | 'headRow'
    | 'featureHead'
    | 'option'
    | 'optionName'
    | 'row'
    | 'feature'
    | 'cell'
    | 'check'
    | 'cross'
    | 'value'
  >;
  datePicker: ComponentSkin<PickerProps<any, any>, FieldSkinSlot | 'root' | 'input' | 'popup'>;
  descriptions: ComponentSkin<
    DescriptionsProps,
    'root' | 'header' | 'title' | 'extra' | 'list' | 'item' | 'label' | 'content' | 'hint'
  >;
  empty: ComponentSkin<EmptyProps, 'root' | 'cover' | 'title' | 'description' | 'action'>;
  entityCard: ComponentSkin<
    EntityCardProps,
    'root' | 'body' | 'subtitle' | 'title' | 'rating' | 'description' | 'meta'
  >;
  eventCard: ComponentSkin<
    EventCardProps,
    'root' | 'date' | 'month' | 'title' | 'meta' | 'description' | 'footer' | 'attendees'
  >;
  followUp: ComponentSkin<FollowUpProps, 'root' | 'title' | 'item'>;
  form: ComponentSkin<
    FormProps<any>,
    'root' | 'field' | 'label' | 'required' | 'extra' | 'footer' | 'reset' | 'submit'
  >;
  highlighter: ComponentSkin<
    HighlighterProps,
    'root' | 'header' | 'title' | 'titleText' | 'actions' | 'body' | 'content'
  >;
  imageGallery: ComponentSkin<ImageGalleryProps, 'root' | 'item' | 'image' | 'caption'>;
  imageGrid: ComponentSkin<ImageGridProps, 'root' | 'item' | 'tile' | 'caption'>;
  input: ComponentSkin<InputProps, FieldSkinSlot | 'root' | 'input' | 'prefix' | 'suffix'>;
  list: ComponentSkin<
    ListProps,
    | 'root'
    | 'row'
    | 'item'
    | 'marker'
    | 'body'
    | 'head'
    | 'label'
    | 'extra'
    | 'description'
    | 'children'
    | 'actions'
    | 'divider'
  >;
  mathFormula: ComponentSkin<MathFormulaProps, 'root'>;
  metricStrip: ComponentSkin<MetricStripProps, MetricSkinSlot | 'root' | 'card' | 'frame' | 'grid'>;
  popover: ComponentSkin<PopoverProps, 'popup' | 'viewport'>;
  profileCard: ComponentSkin<
    ProfileCardProps,
    | 'root'
    | 'banner'
    | 'body'
    | 'avatar'
    | 'location'
    | 'name'
    | 'role'
    | 'bio'
    | 'stats'
    | 'stat'
    | 'statValue'
    | 'statLabel'
    | 'contact'
    | 'contactIcon'
  >;
  progress: ComponentSkin<
    ProgressProps,
    'root' | 'ring' | 'meta' | 'label' | 'info' | 'track' | 'bar' | 'caption'
  >;
  radio: ComponentSkin<RadioProps, 'wrapper' | 'radio' | 'indicator'>;
  radioGroup: ComponentSkin<RadioGroupProps, 'root' | 'label' | 'group' | 'item' | 'description'>;
  rate: ComponentSkin<
    RateProps,
    'field' | 'label' | 'row' | 'root' | 'star' | 'empty' | 'fill' | 'value' | 'count'
  >;
  receiptCard: ComponentSkin<
    ReceiptCardProps,
    | 'root'
    | 'header'
    | 'icon'
    | 'merchant'
    | 'meta'
    | 'rule'
    | 'items'
    | 'qty'
    | 'name'
    | 'note'
    | 'price'
    | 'dashed'
    | 'totals'
    | 'row'
    | 'rowLabel'
    | 'total'
    | 'totalLabel'
    | 'totalAmount'
    | 'footer'
  >;
  recipeCard: ComponentSkin<
    RecipeCardProps,
    | 'root'
    | 'title'
    | 'label'
    | 'count'
    | 'progress'
    | 'progressBar'
    | 'ingredient'
    | 'ingredientText'
    | 'stepNumber'
    | 'stepText'
  >;
  section: ComponentSkin<
    SectionProps,
    'root' | 'header' | 'heading' | 'titleRow' | 'title' | 'eyebrow' | 'desc'
  >;
  segmented: ComponentSkin<SegmentedProps, FieldSkinSlot | 'root' | 'indicator' | 'item'>;
  select: ComponentSkin<SelectProps<any>, FieldSkinSlot | 'root' | 'icon' | 'popup'>;
  skeleton: ComponentSkin<SkeletonProps, 'root' | 'line' | 'avatar' | 'body' | 'bar'>;
  slider: ComponentSkin<
    SliderProps,
    'field' | 'header' | 'label' | 'value' | 'root' | 'control' | 'track' | 'indicator' | 'thumb'
  >;
  statCard: ComponentSkin<StatCardProps, MetricSkinSlot | 'root'>;
  steps: ComponentSkin<
    StepsProps,
    'root' | 'item' | 'indicator' | 'body' | 'head' | 'title' | 'time' | 'description' | 'connector'
  >;
  surface: ComponentSkin<SurfaceProps, 'root' | 'header' | 'title' | 'desc' | 'body'>;
  switch: ComponentSkin<SwitchProps, 'field' | 'label' | 'description' | 'root' | 'thumb'>;
  table: ComponentSkin<
    TableProps<any>,
    | 'root'
    | 'table'
    | 'frame'
    | 'titleBar'
    | 'heading'
    | 'title'
    | 'count'
    | 'search'
    | 'searchIcon'
    | 'searchInput'
    | 'empty'
    | 'pager'
    | 'pagerText'
    | 'pagerButtons'
    | 'pagerButton'
    | 'pagerIndex'
  >;
  tag: ComponentSkin<TagProps, 'root' | 'text' | 'close'>;
  textArea: ComponentSkin<TextAreaProps, FieldSkinSlot | 'root' | 'input'>;
  tooltip: ComponentSkin<TooltipProps, 'arrow' | 'popup' | 'positioner' | 'viewport'>;
  videoEmbed: ComponentSkin<VideoEmbedProps, 'root' | 'frame' | 'caption'>;
  weatherCard: ComponentSkin<
    WeatherCardProps,
    | 'root'
    | 'glow'
    | 'location'
    | 'locationIcon'
    | 'temp'
    | 'unit'
    | 'condition'
    | 'range'
    | 'heroIcon'
    | 'detail'
    | 'detailIcon'
    | 'detailLabel'
    | 'detailValue'
    | 'hourly'
    | 'hour'
    | 'hourLabel'
    | 'hourTemp'
    | 'daily'
    | 'dayLabel'
    | 'dayMin'
    | 'bar'
  >;
}

export type Skin = { [K in keyof SkinRegistry]?: SkinRegistry[K] };

type SkinProps<K extends keyof SkinRegistry> =
  SkinRegistry[K] extends ComponentSkin<infer P, infer _S> ? P : never;

type SkinSlots<K extends keyof SkinRegistry> =
  SkinRegistry[K] extends ComponentSkin<infer _P, infer S> ? Partial<Record<S, SkinStyle>> : never;

const SkinContext = createContext<Skin | null>(null);

export interface SkinProviderProps {
  children?: ReactNode;
  /** Components it names take this look inside the provider; an outer skin keeps the others. */
  skin: Skin;
}

export const SkinProvider = ({ children, skin }: SkinProviderProps) => {
  const parent = use(SkinContext);
  const value = useMemo(() => (parent ? { ...parent, ...skin } : skin), [parent, skin]);
  return <SkinContext value={value}>{children}</SkinContext>;
};

const NO_SLOTS = {};

const withDefaults = <P extends object>(props: P, defaults: Partial<P>): P => {
  let merged: P | undefined;
  for (const key of Object.keys(defaults) as (keyof P)[]) {
    if (props[key] !== undefined || defaults[key] === undefined) continue;
    merged ??= { ...props };
    merged[key] = defaults[key] as P[keyof P];
  }
  return merged ?? props;
};

export const useSkin = <K extends keyof SkinRegistry>(
  name: K,
  props: SkinProps<K>,
): readonly [SkinProps<K>, SkinSlots<K>] => {
  const entry = use(SkinContext)?.[name] as ComponentSkin<SkinProps<K>, string> | undefined;
  if (!entry) return [props, NO_SLOTS as SkinSlots<K>];
  const defaults = typeof entry.props === 'function' ? entry.props(props) : entry.props;
  const merged = defaults ? (withDefaults(props as object, defaults) as SkinProps<K>) : props;
  return [merged, (entry.styles?.(merged) ?? NO_SLOTS) as SkinSlots<K>];
};
