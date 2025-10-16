import React from 'react';

import { NS_EXAM_RES } from "~/enumerate/namespace";
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { InboxOutlined } from '@ant-design/icons';
import { Button, Form, Input, InputNumber, Modal, Upload } from 'antd';



const antPrefixCls = process.env.app.antd['ant-prefix'];
function ModalAnswerCard(props) {
  const { detail, isModify, onOk, onCancel } = props;
  const form = React.useRef();
  const {
    addQuestionsAnswerLoading,
  } = props.examRes;
  console.log(detail);
  React.useEffect(() => {
    if (detail && detail?.id) {
      form.current.setFieldsValue({
        ...detail,
        template: [detail.template].map(i => {
          return {
            uid: '1',
            name: i,
            status: 'done',
            response: {
              data: {
                fileUrl: i
              }
            }
          };
        })
      });
    }
  }, []);
  function onFinish(values) {
    values.template = values.template.map(i => i?.response?.data?.fileUrl)[0];
    if (isModify) {
      values.id = detail.id;
    }
    props[isModify ? 'editQuestionsAnswerAction' : 'addQuestionsAnswerAction'](
      values
    ).then(res => {
      if (res.success) {
        onOk();
      }
    });
  }
  return (
    <Modal
      open
      destroyOnClose
      title={`${isModify ? '编辑' : '新增'}答题卡`}
      maskClosable={false}
      confirmLoading={addQuestionsAnswerLoading}
      onOk={() => {
        form.current.submit();
      }}
      onCancel={onCancel}
    >
      <Form
        ref={form}
        layout="vertical"
        onFinish={onFinish}
      >
        {/*<Form.Item*/}
        {/*  hidden*/}
        {/*  name="chooseEnum"*/}
        {/*  initialValue="FALSE"*/}
        {/*/>*/}
        <Form.Item
          name="name"
          label="答题卡名称"
          rules={[
            {
              message: '请输入答题卡名称',
              required: true
            }
          ]}
        >
          <Input
            allowClear
            maxLength={30}
            placeholder="请输入答题卡名称"
          />
        </Form.Item>
        <Form.Item
          name="sort"
          label="答题卡排序"
          rules={[
            {
              message: '请输入答题卡排序',
              required: true
            }
          ]}
        >
          <InputNumber
            allowClear
            style={{
              width: '100%'
            }}
            placeholder="请输入答题卡排序"
          />
        </Form.Item>
        <Form.Item
          name="template"
          rules={[
            {
              message: '请上传答题卡模板',
              required: true
            }
          ]}
          label="答题卡模板"
          valuePropName="fileList"
          getValueFromEvent={e => e?.fileList || []}
        >
          <Upload.Dragger
            name="file"
            action={`${window.process.env.app.API_HOST}/attachment/files/upload-speed-simple`}
            accept="application/pdf,application/vnd.cups-pdf,application/vnd.sealedmedia.softseal.pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.documen"
            maxCount={1}
          >
            <p className={`${antPrefixCls}-upload-drag-icon`}>
              <InboxOutlined />
            </p>
            <p className={`${antPrefixCls}-upload-text`}>
              将文件拖拽到此处，或点击上传
            </p>
            <p>支持格式: .pdf、.doc、.docx</p>
          </Upload.Dragger>
        </Form.Item>
      </Form>
    </Modal>
  );
}
export default Connect([NS_EXAM_RES], true)(ModalAnswerCard);
