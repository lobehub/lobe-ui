import { Button, cssVar, Flexbox, Popover, Tag, usePopoverContext } from '@lobehub/ui';
import { Check, Code2 } from 'lucide-react';

const Content = () => {
  const { close } = usePopoverContext();
  return (
    <Flexbox gap={16} style={{ padding: '12px 16px', width: 320 }}>
      <Flexbox gap={10}>
        <Flexbox horizontal align="center" gap={8}>
          <Flexbox
            align="center"
            justify="center"
            style={{
              background: cssVar.colorSuccessBg,
              borderRadius: 8,
              height: 36,
              width: 36,
            }}
          >
            <Code2 size={18} style={{ color: cssVar.colorSuccess }} />
          </Flexbox>
          <Flexbox flex={1} gap={4}>
            <Flexbox horizontal align="center" gap={6}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Context API</div>
              <Tag color="green">Recommended</Tag>
            </Flexbox>
          </Flexbox>
        </Flexbox>
        <div style={{ color: cssVar.colorTextSecondary, fontSize: 13, lineHeight: 1.7 }}>
          Access popover controls from within the content component. Close imperatively without
          managing external state.
        </div>
      </Flexbox>

      <Flexbox
        gap={6}
        style={{
          background: cssVar.colorFillTertiary,
          borderRadius: 8,
          fontFamily: 'monospace',
          fontSize: 12,
          padding: 12,
        }}
      >
        <div style={{ color: cssVar.colorTextTertiary }}>
          const {'{ close }'} = usePopoverContext();
        </div>
      </Flexbox>

      <Flexbox horizontal gap={8} justify="flex-end">
        <Button size="small" variant="borderless" onClick={close}>
          Cancel
        </Button>
        <Button
          color="primary"
          icon={<Check size={16} />}
          size="small"
          variant="solid"
          onClick={close}
        >
          Got it
        </Button>
      </Flexbox>
    </Flexbox>
  );
};

export default () => {
  return (
    <Flexbox align="center" justify="center" style={{ padding: 48 }}>
      <Popover content={<Content />} placement="bottom" trigger="click">
        <Button color="primary" icon={<Code2 size={18} />} size="large" variant="solid">
          Show Context Demo
        </Button>
      </Popover>
    </Flexbox>
  );
};
