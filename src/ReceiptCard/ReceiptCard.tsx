'use client';

import clsx from 'clsx';
import { CreditCard, Receipt } from 'lucide-react';
import { memo } from 'react';

import cardsMessages from '@/i18n/resources/en/cards';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';

import { receiptCardClasses } from './stable';
import { styles } from './style';
import type { ReceiptCardProps, ReceiptStatusTone } from './type';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const formatMoney = (value: number, currency: string, locale: string) => {
  try {
    return new Intl.NumberFormat(locale, { currency, style: 'currency' }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
};

const receiptStatusTone = (status: string): ReceiptStatusTone =>
  /paid|complete|deliver|success|confirm/i.test(status)
    ? 'positive'
    : /refund|cancel|fail/i.test(status)
      ? 'negative'
      : 'warning';

const TAG_COLOR: Record<ReceiptStatusTone, string> = {
  negative: 'error',
  positive: 'success',
  warning: 'warning',
};

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` ReceiptCard.
const ReceiptCard = memo<ReceiptCardProps>((rawProps) => {
  const [props, skin] = useSkin('receiptCard', rawProps);
  const {
    className,
    classNames,
    currency = 'USD',
    date,
    discount: discountProp,
    icon,
    items: itemsProp,
    locale = 'en-US',
    merchant,
    metaSeparator = ' · ',
    orderId,
    payment,
    ref,
    shipping: shippingProp,
    status,
    statusRender,
    statusTone,
    style,
    styles: customStyles,
    tax: taxProp,
    texts,
    ...rest
  } = props;
  const { t } = useTranslation(cardsMessages);
  const money = (value: number) => formatMoney(value, currency, locale);
  const items = (itemsProp ?? []).filter((item) => item && isNum(item.price));
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * (isNum(item.qty) ? item.qty : 1),
    0,
  );
  const tax = isNum(taxProp) ? taxProp : 0;
  const shipping = isNum(shippingProp) ? shippingProp : 0;
  const discount = Math.abs(isNum(discountProp) ? discountProp : 0);
  const total = subtotal + tax + shipping - discount;
  const tone = status ? (statusTone ?? receiptStatusTone(status)) : undefined;
  const rows = [
    { label: texts?.subtotal ?? t('receiptCard.subtotal'), value: money(subtotal) },
    shipping
      ? { label: texts?.shipping ?? t('receiptCard.shipping'), value: money(shipping) }
      : shippingProp === 0
        ? {
            label: texts?.shipping ?? t('receiptCard.shipping'),
            value: texts?.free ?? t('receiptCard.free'),
          }
        : null,
    discount
      ? {
          label: texts?.discount ?? t('receiptCard.discount'),
          positive: true,
          value: `-${money(discount)}`,
        }
      : null,
    tax ? { label: texts?.tax ?? t('receiptCard.tax'), value: money(tax) } : null,
  ].filter(Boolean) as { label: string; positive?: boolean; value: string }[];
  const meta = [
    orderId ? (texts?.order ?? t('receiptCard.order')).replace('{id}', orderId) : null,
    date,
  ]
    .filter(Boolean)
    .join(metaSeparator);

  return (
    <div
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.card, styles.root, skin.root],
        clsx(receiptCardClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
      data-status={tone}
    >
      <div
        {...styleProps(
          [styles.header, skin.header],
          clsx(receiptCardClasses('header'), classNames?.header),
          customStyles?.header,
        )}
      >
        <div {...styleProps(styles.headerMain)}>
          <span {...styleProps([styles.icon, skin.icon], receiptCardClasses('icon'))}>
            {icon ?? <Receipt aria-hidden size={16} />}
          </span>
          <span {...styleProps(styles.headerText)}>
            <span {...styleProps([styles.merchant, skin.merchant], receiptCardClasses('merchant'))}>
              {merchant}
            </span>
            {meta ? (
              <span {...styleProps([styles.meta, skin.meta], receiptCardClasses('meta'))}>
                {meta}
              </span>
            ) : null}
          </span>
        </div>
        {status && tone ? (
          statusRender ? (
            statusRender(status, tone)
          ) : (
            <Tag className={receiptCardClasses('status')} color={TAG_COLOR[tone]}>
              {status}
            </Tag>
          )
        ) : null}
      </div>
      <div {...styleProps([styles.rule, skin.rule])} />
      <div
        {...styleProps(
          [styles.items, skin.items],
          clsx(receiptCardClasses('items'), classNames?.items),
          customStyles?.items,
        )}
      >
        {items.length === 0
          ? [0, 1].map((i) => <div key={i} {...styleProps(styles.placeholder)} />)
          : items.map((item, i) => {
              const qty = isNum(item.qty) ? item.qty : 1;
              return (
                <div
                  key={`${item.name}-${i}`}
                  {...styleProps(styles.item, receiptCardClasses('item'))}
                >
                  <div {...styleProps(styles.itemMain)}>
                    <span {...styleProps([styles.qty, skin.qty], receiptCardClasses('qty'))}>
                      {qty}
                    </span>
                    <span {...styleProps(styles.itemText)}>
                      <span {...styleProps([styles.name, skin.name], receiptCardClasses('name'))}>
                        {item.name}
                      </span>
                      {item.note ? (
                        <span {...styleProps([styles.note, skin.note], receiptCardClasses('note'))}>
                          {item.note}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <span {...styleProps([styles.price, skin.price], receiptCardClasses('price'))}>
                    {money(item.price * qty)}
                  </span>
                </div>
              );
            })}
      </div>
      <div {...styleProps([styles.dashed, skin.dashed])} />
      <div
        {...styleProps(
          [styles.totals, skin.totals],
          clsx(receiptCardClasses('totals'), classNames?.totals),
          customStyles?.totals,
        )}
      >
        {rows.map((row) => (
          <div key={row.label} {...styleProps([styles.row, skin.row], receiptCardClasses('row'))}>
            <span {...styleProps([styles.rowLabel, skin.rowLabel])}>{row.label}</span>
            <span {...styleProps([styles.rowValue, row.positive && styles.positive])}>
              {row.value}
            </span>
          </div>
        ))}
        <div {...styleProps([styles.total, skin.total], receiptCardClasses('total'))}>
          <span {...styleProps([styles.totalLabel, skin.totalLabel])}>
            {texts?.total ?? t('receiptCard.total')}
          </span>
          <span {...styleProps([styles.totalAmount, skin.totalAmount])}>{money(total)}</span>
        </div>
      </div>
      {payment ? (
        <div
          {...styleProps(
            [styles.footer, skin.footer],
            clsx(receiptCardClasses('footer'), classNames?.footer),
            customStyles?.footer,
          )}
        >
          <CreditCard aria-hidden size={14} />
          {payment}
        </div>
      ) : null}
    </div>
  );
});

ReceiptCard.displayName = 'ReceiptCard';

export default ReceiptCard;
