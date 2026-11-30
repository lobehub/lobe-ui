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
          <Button icon={ChevronRightIcon} iconPosition={'end'} size={'small'} variant={'text'}>
            View details
          </Button>
        </Flexbox>
        <Flexbox horizontal align={'center'} justify={'space-between'}>
          <Button icon={<ImagePlus size={14} />} size={'small'} variant={'text'}>
            Attach screenshot
          </Button>
          <Button color={'danger'} size={'small'} variant={'text'}>
            Remove
          </Button>
        </Flexbox>
      </Card>
    </Flexbox>
    <Flexbox gap={8}>
      <Text fontSize={12} type={'secondary'}>
        borderless: a hover wash marks the hit area
      </Text>
      <Card>
        <Flexbox horizontal gap={4}>
          <Button icon={Pencil} size={'small'} variant={'borderless'}>
            Edit
          </Button>
          <Button icon={Share2} size={'small'} variant={'borderless'}>
            Share
          </Button>
          <Button color={'danger'} icon={Trash2} size={'small'} variant={'borderless'} />
        </Flexbox>
      </Card>
    </Flexbox>
  </Flexbox>
);
