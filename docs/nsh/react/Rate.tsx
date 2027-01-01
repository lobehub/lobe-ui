import { Flexbox, Rate, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [rating, setRating] = useState(4);
  return (
    <Flexbox align="center" gap={12}>
      <Rate size={26} value={rating} onChange={setRating} />
      <Text>{rating >= 4 ? 'Thanks for your support!' : 'What could we improve?'}</Text>
    </Flexbox>
  );
}
