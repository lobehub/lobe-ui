import { Button, Flexbox } from '@lobehub/ui';

export default () => (
  <Flexbox gap={20} padding={16}>
    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>Size</span>
      <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
        <Button color="primary" size="small" variant="solid">
          Small
        </Button>
        <Button color="primary" size="middle" variant="solid">
          Middle
        </Button>
        <Button color="primary" size="large" variant="solid">
          Large
        </Button>
      </Flexbox>
      <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
        <Button size="small">Small</Button>
        <Button size="middle">Middle</Button>
        <Button size="large">Large</Button>
      </Flexbox>
    </Flexbox>

    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>Shape</span>
      <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
        <Button color="primary" shape="default" variant="solid">
          Default
        </Button>
        <Button color="primary" shape="round" variant="solid">
          Round
        </Button>
        <Button shape="round">Round</Button>
      </Flexbox>
    </Flexbox>

    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>Block</span>
      <Button block color="primary" variant="solid">
        Sign in
      </Button>
      <Button block>Continue with Google</Button>
    </Flexbox>
  </Flexbox>
);
