import { Flexbox, getToken, Icon, Slider, Switch } from 'lobe-ui';
import { Bookmark, Heart, Search, Settings, Sparkles, Star } from 'lobe-ui/lucide';
import { signal } from 'nsh';

/** Adjust the size, stroke and fill of Lucide icons in the native renderer. */
export function Example() {
  const size = signal(24);
  const stroke = signal(2);
  const fill = signal(true);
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
        <Each of={[Search, Settings, Sparkles]}>
          {(icon) => <Icon icon={icon()} size={size()} strokeWidth={stroke()} />}
        </Each>
        <Icon
          color={getToken().info.base}
          fill={fill()}
          icon={Bookmark}
          size={size()}
          strokeWidth={stroke()}
        />
        <Icon
          color={getToken().error.base}
          fill={fill()}
          icon={Heart}
          size={size()}
          strokeWidth={stroke()}
        />
        <Icon
          color={getToken().warning.base}
          fill={fill()}
          icon={Star}
          size={size()}
          strokeWidth={stroke()}
        />
      </Flexbox>
      <Slider label="Size" max={36} min={12} unit="px" value={size()} onChange={size.set} />
      <Slider
        label="Stroke width"
        max={3}
        min={1}
        step={0.5}
        value={stroke()}
        onChange={stroke.set}
      />
      <Switch checked={fill()} label="Fill colored icons" onChange={fill.set} />
    </Flexbox>
  );
}
