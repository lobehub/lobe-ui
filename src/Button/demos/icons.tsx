import { Button, Flexbox } from '@lobehub/ui';
import { ArrowRight, Download, Search, Settings, Trash } from 'lucide-react';
import { useState } from 'react';

export default () => {
  const [loading, setLoading] = useState(false);

  const trigger = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1600);
  };

  return (
    <Flexbox gap={20} padding={16}>
      <Flexbox gap={8}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>Icon</span>
        <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
          <Button color="primary" icon={<Download size={14} />} variant="solid">
            Download
          </Button>
          <Button icon={<Search size={14} />}>Search</Button>
          <Button
            color="primary"
            icon={<ArrowRight size={14} />}
            iconPosition="end"
            variant="solid"
          >
            Continue
          </Button>
          <Button icon={Trash}>Bare icon component</Button>
        </Flexbox>
      </Flexbox>

      <Flexbox gap={8}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>Icon only</span>
        <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
          <Button icon={<Settings size={14} />} size="small" />
          <Button icon={<Settings size={14} />} />
          <Button icon={<Settings size={14} />} size="large" />
          <Button color="danger" icon={<Trash size={14} />} variant="solid" />
          <Button color="primary" icon={<Settings size={14} />} shape="circle" variant="solid" />
        </Flexbox>
      </Flexbox>

      <Flexbox gap={8}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>Loading</span>
        <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
          <Button color="primary" loading={loading} variant="solid" onClick={trigger}>
            Submit
          </Button>
          <Button loading={loading} onClick={trigger}>
            Save draft
          </Button>
          <Button loading color="primary" icon={<Download size={14} />} variant="solid">
            Downloading
          </Button>
          <Button loading shape="circle" />
        </Flexbox>
      </Flexbox>

      <Flexbox gap={8}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>Link (href)</span>
        <Flexbox horizontal align="center" gap={8} style={{ flexWrap: 'wrap' }}>
          <Button href="https://lobehub.com" target="_blank" variant="link">
            Visit LobeHub
          </Button>
          <Button href="https://lobehub.com" target="_blank">
            Open
          </Button>
        </Flexbox>
      </Flexbox>
    </Flexbox>
  );
};
