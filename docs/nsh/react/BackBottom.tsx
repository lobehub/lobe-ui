import { BackBottom } from '@lobehub/ui/chat';
import { useEffect, useRef } from 'react';

export function Example() {
  const targetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (targetRef.current) targetRef.current.scrollTop = 1;
  }, []);
  return (
    <div style={{ position: 'relative' }}>
      <div ref={targetRef} style={{ height: 148, overflow: 'auto' }}>
        {Array.from({ length: 24 }, (_, i) => (
          <div key={i} style={{ lineHeight: '24px' }}>
            Message {i + 1}
          </div>
        ))}
      </div>
      <BackBottom target={targetRef} visibilityHeight={20} />
    </div>
  );
}
