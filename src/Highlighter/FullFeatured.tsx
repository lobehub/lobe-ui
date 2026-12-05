'use client';

import clsx from 'clsx';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { memo, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import ActionIcon from '@/ActionIcon';
import CopyButton from '@/CopyButton';
import { Flexbox } from '@/Flex';
import { getCodeLanguageDisplayName, getCodeLanguageFilename } from '@/Highlighter/const';
import MaterialFileTypeIcon from '@/MaterialFileTypeIcon';
import type { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';
import { stopPropagation } from '@/utils/dom';

import LangSelect from './LangSelect';
import { highlighterMarker } from './marker.stylex';
import { highlighterClasses } from './stable';
import {
  bodyStyles,
  expandCls,
  headerFlexProps,
  headerStyles,
  rootClassName,
  rootStyles,
  styles,
} from './style';
import { type HighlighterProps } from './type';

type HighlighterSkinSlots = ReturnType<typeof useSkin<'highlighter'>>[1];

interface HeaderLanguageProps {
  allowChangeLanguage: boolean;
  displayName: string;
  fileName?: string;
  filetype: string;
  icon?: ReactNode;
  language: string;
  setLanguage?: (language: string) => void;
  showLanguage?: boolean;
  skin: HighlighterSkinSlots;
}

const HeaderLanguage = memo<HeaderLanguageProps>(
  ({
    allowChangeLanguage,
    displayName,
    fileName,
    filetype,
    icon,
    language,
    setLanguage,
    showLanguage,
    skin,
  }) => {
    if (!showLanguage) return null;

    if (allowChangeLanguage && !fileName)
      return <LangSelect value={language.toLowerCase()} onSelect={setLanguage} />;

    return (
      <Flexbox
        horizontal
        align={'center'}
        flex={1}
        gap={4}
        justify={'flex-start'}
        paddingInline={8}
        {...styleProps(
          [styles.title, skin.title],
          clsx('language-title', highlighterClasses('title')),
        )}
      >
        {icon || (
          <MaterialFileTypeIcon
            fallbackUnknownType={false}
            filename={filetype}
            size={18}
            type={'file'}
            variant={'raw'}
          />
        )}
        <div {...styleProps([styles.titleText, skin.titleText])}>{displayName}</div>
      </Flexbox>
    );
  },
  (prev, next) =>
    prev.allowChangeLanguage === next.allowChangeLanguage &&
    prev.displayName === next.displayName &&
    prev.fileName === next.fileName &&
    prev.filetype === next.filetype &&
    prev.icon === next.icon &&
    prev.language === next.language &&
    prev.setLanguage === next.setLanguage &&
    prev.showLanguage === next.showLanguage &&
    prev.skin === next.skin,
);

interface HighlighterFullFeaturedProps extends Omit<
  HighlighterProps,
  'children' | 'bodyRender' | 'enableTransformer'
> {
  content: string;
  setLanguage?: (language: string) => void;
  skin: HighlighterSkinSlots;
}

export const HighlighterFullFeatured = memo<HighlighterFullFeaturedProps & { children: ReactNode }>(
  ({
    content,
    language,
    setLanguage,
    showLanguage,
    className,
    classNames,
    styles: customStyles,
    style,
    allowChangeLanguage = false,
    collapsible = true,
    fileName,
    icon,
    actionsRender,
    copyable,
    variant,
    shadow,
    wrap,
    defaultExpand = true,
    children,
    skin,
    ...rest
  }) => {
    const [expanded, setExpanded] = useState(defaultExpand);
    const expand = !collapsible || expanded;
    const contentRef = useRef(content);

    useEffect(() => {
      contentRef.current = content;
    }, [content]);

    const getContent = useCallback(() => contentRef.current, []);

    const originalActions = useMemo(() => {
      if (!copyable) return null;
      return <CopyButton content={getContent} size={'small'} />;
    }, [copyable, getContent]);

    const actions = useMemo(() => {
      if (!actionsRender) return originalActions;
      return actionsRender({
        actionIconSize: 'small',
        content,
        getContent,
        language,
        originalNode: originalActions,
      });
    }, [actionsRender, content, getContent, language, originalActions]);

    const displayName = useMemo(() => {
      if (fileName) return fileName;
      return getCodeLanguageDisplayName(language);
    }, [fileName, language]);

    const filetype = useMemo(() => {
      if (fileName) return fileName;
      return getCodeLanguageFilename(language);
    }, [fileName, language]);

    const handleToggleExpand = useCallback(() => {
      setExpanded((prev) => !prev);
    }, []);

    return (
      <Flexbox
        data-code-type="highlighter"
        width={'100%'}
        {...toDataAttributes({ expanded: expand, shadow, variant, wrap })}
        {...rest}
        {...styleProps(
          [highlighterMarker, rootStyles({ shadow, variant }), skin.root],
          rootClassName(wrap, className),
          style,
        )}
      >
        <Flexbox
          horizontal
          align={'center'}
          justify={'space-between'}
          onClick={collapsible ? handleToggleExpand : undefined}
          {...headerFlexProps(variant)}
          {...styleProps(
            [headerStyles(variant, collapsible), skin.header],
            clsx(highlighterClasses('header'), classNames?.header),
            customStyles?.header,
          )}
        >
          <HeaderLanguage
            allowChangeLanguage={allowChangeLanguage}
            displayName={displayName}
            fileName={fileName}
            filetype={filetype}
            icon={icon}
            language={language}
            setLanguage={setLanguage}
            showLanguage={showLanguage}
            skin={skin}
          />
          <Flexbox horizontal align={'center'} flex={'none'} gap={4} onClick={stopPropagation}>
            <Flexbox
              horizontal
              align={'center'}
              flex={'none'}
              gap={4}
              {...styleProps(
                [styles.panelActions, skin.actions],
                clsx('panel-actions', highlighterClasses('panel-actions')),
              )}
            >
              {actions}
            </Flexbox>
            {collapsible && (
              <ActionIcon
                className={highlighterClasses('expand-toggle')}
                icon={expand ? ChevronDown : ChevronRight}
                size={'small'}
                onClick={handleToggleExpand}
              />
            )}
          </Flexbox>
        </Flexbox>
        <Flexbox
          height={expand ? undefined : 0}
          {...styleProps(
            [bodyStyles(expand, variant), skin.body],
            clsx(highlighterClasses('body'), expand && expandCls, classNames?.body),
            customStyles?.body,
          )}
        >
          {children}
        </Flexbox>
      </Flexbox>
    );
  },
);

export default HighlighterFullFeatured;
