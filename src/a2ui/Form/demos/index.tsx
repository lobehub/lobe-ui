import { Input } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';
import { Form, useForm } from '@lobehub/ui/form';

// Sample data from the A2UI standard `Form` (CopilotKit Gen UI 2.0, MIT).
export default () => {
  const form = useForm({ initialValues: { email: '' }, onSubmit: () => {} });
  return (
    <A2uiScope>
      <Form aria-label="Newsletter" form={form}>
        <Form.Field label="Email" name="email">
          <Input placeholder="name@company.com" type="email" />
        </Form.Field>
        <Form.SubmitFooter enableReset={false} texts={{ submit: 'Subscribe' }} />
      </Form>
    </A2uiScope>
  );
};
