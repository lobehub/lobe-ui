import { Button } from '@lobehub/ui';
import { RouteProgress } from '@lobehub/ui/dashboard';
import { useState } from 'react';

export default () => {
  const [loading, setLoading] = useState(true);
  return (
    <div>
      <RouteProgress loading={loading} />
      <Button color="primary" variant="solid" onClick={() => setLoading((current) => !current)}>
        {loading ? 'Finish' : 'Start'}
      </Button>
    </div>
  );
};
