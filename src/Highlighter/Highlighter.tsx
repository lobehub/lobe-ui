'use client';

import clsx from 'clsx';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import CopyButton from '@/CopyButton';
import { Flexbox } from '@/Flex';
import { getCodeLanguageDisplayName } from '@/Highlighter/const';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';
import { toDataAttributes } from '@/utils/bem';

import FullFeatured from './FullFeatured';
import { highlighterClasses } from './stable';
import { actionsHoverCls, langHoverCls, rootClassName, rootStyles, styles } from './style';
import { SyntaxHighlighterImpl } from './SyntaxHighlighter';
import { type HighlighterProps } from './type';

export const Highlighter = memo<HighlighterProps>((rawProps) => {
  const [props, skin] = useSkin('highlighter', rawProps);
  const {
    animated,
    fullFeatured,
    actionIconSize,
    children,
    language = 'markdown',
    className,
    classNames,
    styles: customStyles,
    copyable = true,
    showLanguage = true,
    variant = 'filled',
    shadow,
    wrap,
    bodyRender,
    actionsRender,
    enableTransformer: _enableTransformer,
    theme,
    icon,
    fileName,
    allowChangeLanguage,
    collapsible,
    defaultExpand = true,
    ...rest
  } = props;
  const [lang, setLang] = useState(language);

  // Safely handle children with boundary check
  const tirmedChildren = useMemo(() => {
    if (children === null || children === undefined) return '';
    if (typeof children !== 'string') {
      console.warn('Highlighter: children should be a string, received:', typeof children);
      return String(children);
    }
    return children.trim();
  }, [children]);

  const copyContentRef = useRef(tirmedChildren);

  useEffect(() => {
    copyContentRef.current = tirmedChildren;
  }, [tirmedChildren]);

  const getCopyContent = useCallback(() => copyContentRef.current, []);

  const originalActions = useMemo(() => {
    if (!copyable) return null;
    return (
      <CopyButton
        glass
        content={getCopyContent}
        size={actionIconSize || { blockSize: 28, size: 16 }}
      />
    );
  }, [actionIconSize, copyable, getCopyContent]);

  const actions = useMemo(() => {
    if (!actionsRender) return originalActions;
    return actionsRender({
      actionIconSize,
      content: tirmedChildren,
      getContent: getCopyContent,
      language: lang,
      originalNode: originalActions,
    });
  }, [actionIconSize, actionsRender, getCopyContent, lang, originalActions, tirmedChildren]);

  const originalBody = useMemo(
    () => (
      <SyntaxHighlighterImpl
        animated={animated}
        className={clsx(highlighterClasses('content'), classNames?.content)}
        language={lang?.toLowerCase()}
        style={customStyles?.content}
        theme={theme}
        variant={variant}
        xstyle={[styles.content, skin.content]}
      >
        {tirmedChildren}
      </SyntaxHighlighterImpl>
    ),
    [
      animated,
      lang,
      theme,
      tirmedChildren,
      variant,
      skin.content,
      classNames?.content,
      customStyles?.content,
    ],
  );

  const displayName = useMemo(() => {
    if (fileName) return fileName;
    return getCodeLanguageDisplayName(language);
  }, [fileName, language]);

  const body = useMemo(() => {
    if (!bodyRender) return originalBody;
    return bodyRender({ content: tirmedChildren, language: lang, originalNode: originalBody });
  }, [bodyRender, lang, originalBody, tirmedChildren]);

  if (fullFeatured)
    return (
      <FullFeatured
        actionsRender={actionsRender}
        allowChangeLanguage={allowChangeLanguage}
        className={className}
        classNames={classNames}
        collapsible={collapsible}
        content={tirmedChildren}
        copyable={copyable}
        defaultExpand={defaultExpand}
        fileName={fileName}
        icon={icon}
        language={language}
        setLanguage={setLang}
        shadow={shadow}
        showLanguage={showLanguage}
        skin={skin}
        styles={customStyles}
        variant={variant}
        wrap={wrap}
        {...rest}
      >
        {body}
      </FullFeatured>
    );

  return (
    <Flexbox
      data-code-type="highlighter"
      width={'100%'}
      {...toDataAttributes({ shadow, variant, wrap })}
      {...rest}
      {...styleProps(
        [rootStyles({ shadow, variant }), skin.root],
        rootClassName(wrap, className),
        rest.style,
      )}
    >
      <Flexbox
        horizontal
        align={'center'}
        flex={'none'}
        gap={4}
        {...styleProps(styles.actions, clsx(actionsHoverCls, highlighterClasses('actions')))}
      >
        {actions}
      </Flexbox>
      {showLanguage && language && (
        <Tag className={clsx(langHoverCls, highlighterClasses('language'))}>{displayName}</Tag>
      )}
      {body}
    </Flexbox>
  );
});

Highlighter.displayName = 'Highlighter';

export default Highlighter;
