import { Flexbox, Input, Steps, Tag } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

const Card = () => (
  <Flexbox gap={16} style={{ flex: 1, minWidth: 300 }}>
    <Flexbox horizontal gap={6} wrap="wrap">
      <Tag color="success">Confirmed</Tag>
      <Tag color="info">2 travellers</Tag>
      <Tag color="#f59e0b" shape="round">
        Window seat
      </Tag>
    </Flexbox>
    <Steps
      current={1}
      orientation="vertical"
      items={[
        { time: 'Oct 14', title: 'Booked' },
        { description: 'Seat 14A, gate opens 45 min before.', time: 'Oct 15', title: 'Check in' },
        { time: 'Oct 16', title: 'Fly to Lisbon' },
      ]}
    />
    <Input label="Notes for the host" placeholder="Arriving around 9 pm" />
  </Flexbox>
);

export default () => (
  <Flexbox horizontal gap={32} paddingBlock={24} wrap="wrap">
    <Card />
    <A2uiScope>
      <Card />
    </A2uiScope>
  </Flexbox>
);
