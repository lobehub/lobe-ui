import { Button, Flexbox, Text } from '@lobehub/ui';
import { ChevronRightIcon, ImagePlus, Pencil, Share2, Trash2 } from 'lucide-react';

const Card = ({ children }: { children: React.ReactNode }) => (
  <Flexbox
    gap={12}
    padding={16}
    style={{
      border: '1px solid var(--lobe-color-border-secondary, rgba(127,127,127,0.25))',
      borderRadius: 12,
      maxWidth: 360,
    }}
  >
    {children}
  </Flexbox>
);

export default () => (
  <Flexbox gap={20} padding={16}>
    <Flexbox gap={8}>
      <Text fontSize={12} type={'secondary'}>
        text: a text action, flush with the copy around it
      </Text>
      <Card>
        <Flexbox horizontal align={'center'} justify={'space-between'}>
          <Text strong>Plan usage</Text>
          <Button icon={ChevronRightIcon} iconPosition={'end'} size={'small'} type={'text'}>
            View details
          </Button>
        </Flexbox>
        <Flexbox horizontal align={'center'} justify={'space-between'}>
          <Button icon={<ImagePlus size={14} />} size={'small'} type={'text'}>
            Attach screenshot
          </Button>
          <Button danger size={'small'} type={'text'}>
            Remove
          </Button>
        </Flexbox>
      </Card>
    </Flexbox>
    <Flexbox gap={8}>
      <Text fontSize={12} type={'secondary'}>
        ghost: a borderless button whose hover wash marks the hit area
      </Text>
      <Card>
        <Flexbox horizontal gap={4}>
          <Button ghost icon={Pencil} size={'small'}>
            Edit
          </Button>
          <Button ghost icon={Share2} size={'small'}>
            Share
          </Button>
          <Button danger ghost icon={Trash2} size={'small'} />
        </Flexbox>
      </Card>
    </Flexbox>
  </Flexbox>
);
