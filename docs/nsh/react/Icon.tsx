import { Flexbox, Icon, Slider, Switch, useTheme } from '@lobehub/ui';
import { Bookmark, Heart, Search, Settings, Sparkles, Star } from 'lucide-react';
import { useState } from 'react';

export function Example() {
  const theme = useTheme();
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(2);
  const [fill, setFill] = useState(true);
  return (
    <Flexbox gap={16}>
      <Flexbox
        horizontal
        align="center"
        gap={16}
        justify="center"
        style={{ minHeight: 48 }}
        wrap="wrap"
      >
        {[Search, Settings, Sparkles].map((icon) => (
          <Icon icon={icon} key={icon.displayName} size={{ size, strokeWidth: stroke }} />
        ))}
        <Icon
          color={theme.colorInfo}
          fill={fill ? theme.colorInfo : 'none'}
          icon={Bookmark}
          size={{ size, strokeWidth: stroke }}
        />
        <Icon
          color={theme.colorError}
          fill={fill ? theme.colorError : 'none'}
          icon={Heart}
          size={{ size, strokeWidth: stroke }}
        />
        <Icon
          color={theme.colorWarning}
          fill={fill ? theme.colorWarning : 'none'}
          icon={Star}
          size={{ size, strokeWidth: stroke }}
        />
      </Flexbox>
      <Slider label="Size" max={36} min={12} unit="px" value={size} onChange={setSize} />
      <Slider label="Stroke width" max={3} min={1} step={0.5} value={stroke} onChange={setStroke} />
      <Switch checked={fill} label="Fill colored icons" onChange={setFill} />
    </Flexbox>
  );
}
