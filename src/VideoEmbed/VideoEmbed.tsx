'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { memo, useMemo } from 'react';

import videoMessages from '@/i18n/resources/en/video';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';
import Video from '@/Video';

import { videoEmbedSourceOf } from './source';
import { videoEmbedClasses } from './stable';
import type { VideoEmbedProps } from './type';

const styles = stylex.create({
  caption: {
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
  },
  frame: {
    overflow: 'hidden',
    borderColor: cssVar.colorBorderSecondary,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    // The letterbox behind the player, as the lobe-ui `Video` frame.
    backgroundColor: '#000',
    inlineSize: '100%',
  },
  player: {
    borderWidth: 0,
    display: 'block',
    blockSize: '100%',
    inlineSize: '100%',
  },
  root: {
    gap: 6,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    inlineSize: '100%',
    minInlineSize: 0,
  },
  unsupported: {
    alignItems: 'center',
    color: cssVar.colorTextLightSolid,
    display: 'flex',
    fontSize: 12,
    justifyContent: 'center',
    opacity: 0.65,
    blockSize: '100%',
  },
});

const VideoEmbed = memo<VideoEmbedProps>((rawProps) => {
  const [props, skin] = useSkin('videoEmbed', rawProps);
  const {
    className,
    classNames,
    poster,
    ref,
    style,
    styles: customStyles,
    texts,
    title,
    url,
    ...rest
  } = props;
  const { t } = useTranslation(videoMessages);
  const source = useMemo(() => videoEmbedSourceOf(url), [url]);
  const name = title ?? texts?.title ?? t('video.embedTitle');

  return (
    <figure
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.root, skin.root],
        clsx(videoEmbedClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
      data-source={source.kind}
    >
      <div
        {...styleProps(
          [styles.frame, skin.frame],
          clsx(videoEmbedClasses('frame'), classNames?.frame),
          { aspectRatio: '16 / 9', ...customStyles?.frame },
        )}
      >
        {source.kind === 'youtube' || source.kind === 'vimeo' ? (
          <iframe
            allowFullScreen
            allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            src={source.src}
            title={name}
            {...styleProps(styles.player, videoEmbedClasses('player'))}
          />
        ) : source.kind === 'file' ? (
          <Video
            className={videoEmbedClasses('player')}
            height="100%"
            poster={poster}
            src={source.src}
            style={{ height: '100%', width: '100%' }}
            width="100%"
          />
        ) : (
          <div {...styleProps(styles.unsupported, videoEmbedClasses('unsupported'))}>
            {texts?.unsupported ?? t('video.embedUnsupported')}
          </div>
        )}
      </div>
      {title ? (
        <figcaption
          {...styleProps(
            [styles.caption, skin.caption],
            clsx(videoEmbedClasses('caption'), classNames?.caption),
            customStyles?.caption,
          )}
        >
          {title}
        </figcaption>
      ) : null}
    </figure>
  );
});

VideoEmbed.displayName = 'VideoEmbed';

export default VideoEmbed;
