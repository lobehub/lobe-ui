import type * as stylex from '@stylexjs/stylex';

// StyleX cannot reach elements a component renders without a slot (table cells, picker cells), so
// hand-written CSS styles them under a plain class. This passes that class through a skin slot in
// the compiled-style shape stylex.defineMarker() emits.
export const plainClass = (name: string) =>
  ({ $$css: true, [name]: name }) as unknown as stylex.CompiledStyles;
