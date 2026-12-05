import { Checkbox, Input, Select, TextArea } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';
import { Form, useForm } from '@lobehub/ui/form';

export default () => {
  const form = useForm({
    initialValues: { agree: true, email: '', message: '', name: '', size: 'm' },
    onSubmit: () => {},
  });
  return (
    <A2uiScope>
      <Form aria-label="Request a demo" form={form}>
        <Form.Field label="Full name" name="name">
          <Input placeholder="Ada Lovelace" />
        </Form.Field>
        <Form.Field label="Work email" name="email">
          <Input placeholder="name@company.com" type="email" />
        </Form.Field>
        <Form.Field label="Team size" name="size">
          <Select
            options={[
              { label: '1-10', value: 's' },
              { label: '11-50', value: 'm' },
              { label: '51+', value: 'l' },
            ]}
          />
        </Form.Field>
        <Form.Field label="What do you want to see?" name="message">
          <TextArea placeholder="Tell us in a sentence or two" rows={3} />
        </Form.Field>
        <Form.Field bare name="agree">
          <Checkbox>Email me product updates</Checkbox>
        </Form.Field>
        <Form.SubmitFooter texts={{ reset: 'Cancel', submit: 'Request demo' }} />
      </Form>
    </A2uiScope>
  );
};
