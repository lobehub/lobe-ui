import { stylelint } from '@lobehub/lint';

const [logicalSpecEnabled, logicalSpecOptions] = stylelint.rules['liberty/use-logical-spec'];

export default {
  ...stylelint,
  rules: {
    'custom-property-pattern': null,
    'no-descending-specificity': null,
    ...stylelint.rules,
    'liberty/use-logical-spec': [
      logicalSpecEnabled,
      {
        ...logicalSpecOptions,
        except: [...logicalSpecOptions.except, /^overflow(-[xy])?$/i, 'animation-timeline'],
      },
    ],
  },
};
