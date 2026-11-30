import {
  BUTTON_DOCS_URL,
  BUTTON_NEXT_STEPS,
  DOCS_URL,
  type NextStep,
  type Rule,
  V6_NEXT_STEPS,
} from './report';
import { buttonRules } from './rules/button';
import { v6Rules } from './rules/v6';
import type { Transform } from './transform';
import { buttonTransforms } from './transforms/button';
import { v6Transforms } from './transforms/v6';

export type MigrationId = 'v6' | 'button';

export interface MigrationSet {
  /** Checks `package.json` and scans stylesheets (v6 only). */
  checksProject: boolean;
  docsUrl: string;
  id: MigrationId;
  nextSteps: NextStep[];
  /** Files that cannot match are skipped before parsing. */
  relevant: RegExp;
  rules: Rule[];
  title: string;
  transforms: Transform[];
}

export const v6Set: MigrationSet = {
  checksProject: true,
  docsUrl: DOCS_URL,
  id: 'v6',
  nextSteps: V6_NEXT_STEPS,
  relevant:
    /@lobehub\/ui|antd|@ant-design|rc-|@rc-component|ant-|['"]ant['"]|useThemeMode|useTheme/,
  rules: v6Rules,
  title: '@lobehub/ui v6 migration report',
  transforms: v6Transforms,
};

export const buttonSet: MigrationSet = {
  checksProject: false,
  docsUrl: BUTTON_DOCS_URL,
  id: 'button',
  nextSteps: BUTTON_NEXT_STEPS,
  relevant: /@lobehub\/ui/,
  rules: buttonRules,
  title: '@lobehub/ui Button variant migration report',
  transforms: buttonTransforms,
};

export const MIGRATION_SETS: Record<MigrationId, MigrationSet> = { button: buttonSet, v6: v6Set };
