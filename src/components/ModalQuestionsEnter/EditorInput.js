import React from 'react';
import Editor from 'jjb-react-admin-component-new/Editor/editor2';

import { Form, Modal } from 'antd';

function EditorInput({ onCancel, form: enterForm, namePath = [] }) {
  const [form] = Form.useForm();
  React.useEffect(() => {
    form.setFieldsValue({
      content: enterForm.getFieldValue(namePath)
    });
  }, [namePath]);
  return (
    <Modal
      open
      title="富文本输入"
      width={800}
      footer={null}
      onCancel={onCancel}
    >
      <Form
        form={form}
        layout="vertical"
        onValuesChange={(changedValues, allValues) => {
          enterForm.setFieldValue(namePath, allValues.content);
        }}
      >
        <Form.Item
          name="content"
          label="内容"
        >
          <Editor height={500} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
export default EditorInput;
