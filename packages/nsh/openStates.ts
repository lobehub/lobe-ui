// Native snapshots of overlays that would otherwise only show their trigger.
export const captureWidths = [356, 620] as const;
export const captureHeight = 400;

interface OpenState {
  hover?: boolean;
  target: string;
  visible: string;
}

const overlays: Record<string, OpenState> = {
  ChatActionsBar: { target: 'role:button[More actions]', visible: 'role:menuitem[Delete]' },
  EditableMessageList: { target: 'role:combobox[Input]', visible: 'System' },
  MessageModal: { target: 'View reply', visible: 'role:button[Edit]' },
  Modal: { target: 'Publish changes', visible: 'role:button[Publish]' },
  Pagination: { target: '10 / page', visible: '20 / page' },
  Popover: { hover: true, target: 'Workspace details', visible: 'Personal workspace' },
  Select: { target: 'role:combobox[Balanced]', visible: 'Reasoning' },
  Tooltip: { hover: true, target: 'Private project', visible: 'Visible only to you' },
};

export function openState(name: string, width: number): OpenState | undefined {
  // Wide tables sort in place. Compact tables open a sorting sheet.
  if (name === 'Table' && width < 576) return { target: 'Tokens', visible: 'Ascending' };
  return overlays[name];
}
