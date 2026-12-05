import { Flexbox, Tag } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

const colors = ['default', 'success', 'warning', 'error', 'info', 'discovery'] as const;

export default () => {
  return (
    <A2uiScope>
      <Flexbox gap={12}>
        <Flexbox horizontal gap={6} wrap="wrap">
          {colors.map((color) => (
            <Tag color={color} key={color}>
              {color}
            </Tag>
          ))}
        </Flexbox>
        <Flexbox horizontal gap={6} wrap="wrap">
          {colors.map((color) => (
            <Tag color={color} key={color} shape="round" size="small">
              {color}
            </Tag>
          ))}
        </Flexbox>
      </Flexbox>
    </A2uiScope>
  );
};
