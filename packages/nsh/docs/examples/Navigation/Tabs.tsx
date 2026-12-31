import { Tabs, Text } from 'lobe-ui';

/** Organize related views under a row of selectable tabs. */
export function Example() {
  return (
    <Tabs
      items={[
        { key: 'profile', label: 'Profile', children: <Text>Manage your public profile.</Text> },
        { key: 'security', label: 'Security', children: <Text>Review active sessions.</Text> },
        { key: 'team', label: 'Team', disabled: true },
      ]}
    />
  );
}
