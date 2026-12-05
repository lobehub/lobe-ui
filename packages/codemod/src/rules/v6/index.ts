import type { Rule } from '../../report';
import { a2uiVariant } from './a2uiVariant';
import { antClassNames } from './antClassNames';
import { antdImports } from './antdImports';
import { changedComponents } from './changedComponents';
import { datePickerProps } from './datePickerProps';
import { removedExports } from './removedExports';
import { removedSubpathStrings } from './removedSubpathStrings';
import { staticCss } from './staticCss';
import { styleProvider } from './styleProvider';
import { tableProps } from './tableProps';
import { testMocks } from './testMocks';
import { themeMode } from './themeMode';
import { themeProvider } from './themeProvider';
import { videoProps } from './videoProps';

export const v6Rules: Rule[] = [
  themeProvider,
  styleProvider,
  staticCss,
  removedExports,
  removedSubpathStrings,
  changedComponents,
  antdImports,
  themeMode,
  antClassNames,
  videoProps,
  tableProps,
  datePickerProps,
  testMocks,
  a2uiVariant,
];
