import React from 'react';
import { Form, Input, message, Modal } from 'antd';
import ImageUploader from 'jjb-react-admin-component-new/ImageUploader';
import { NS_EXAM_PLAN } from '~/enumerate/namespace';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { tools } from '@cqsjjb/jjb-common-lib';

const AddTestTakersModal = props => {

  const [ form ] = Form.useForm();
  if (props.rowData) {
    form.setFieldsValue(props.rowData);
  }

  const validateIdCard = (_, value) => {
    const idCardPattern = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
    if (!value) {
      return Promise.reject(new Error('请输入身份证号'));
    }
    if (!idCardPattern.test(value)) {
      return Promise.reject(new Error('请输入有效的18位身份证号'));
    }
    return Promise.resolve();
  };


  const validatePhoneNumber = (_, value) => {
    const phonePattern = /^1[3-9]\d{9}$/;
    if (!value) {
      return Promise.reject(new Error('请输入手机号码'));
    }
    if (!phonePattern.test(value)) {
      return Promise.reject(new Error('请输入有效的手机号码'));
    }
    return Promise.resolve();
  };

  const validateName = (_, value) => {
    const namePattern = /^[A-Za-z\u4e00-\u9fa5]{2,50}$/;
    if (!value) {
      return Promise.reject(new Error('请输入姓名'));
    }
    if (value.length < 2) {
      return Promise.reject(new Error('姓名至少需要两个字符'));
    }
    if (!namePattern.test(value)) {
      return Promise.reject(new Error('姓名格式错误，仅支持汉字、字母。'));
    }
    return Promise.resolve();
  };
  // onCancel={handleCancel}
  return (
    <Modal
      open
      title={props.rowData
        ? '编辑考生'
        : '新增考生'}
      onCancel={() => props?.onCancel()}
      onOk={() => {
        form.submit();
        const values = form.getFieldsValue();
        values.planId = tools.routerParamQuery().planId;
        const res = props.rowData
          ? props.editStudentAction({ ...props.rowData, ...values })
          : props.addStudentAction(values);
        res.then(data => {
          if (data.success) {
            message.success(props.rowData
              ? '编辑成功'
              : '新增成功');
            props?.onCancel()
          }
        });
      }}
    >
      <Form
        form={form}
        labelCol={{ flex: '0 0 80px' }}
      >
         <Form.Item
           label="姓名"
           name="name"
           rules={[
             {
               required: true,
               message: '请输入姓名'
             },
             {
               validator: validateName
             }
           ]}
           validateFirst={true}
         >
          <Input
            maxLength={50}
            minLength={2}
            placeholder="请输入姓名"
          />
        </Form.Item>
        <Form.Item
          label="手机号"
          name="phone"
          rules={[
            {
              required: true,
              message: '请输入手机号码'
            },
            {
              validator: validatePhoneNumber
            }
          ]}
          validateFirst={true}
        >
          <Input
            maxLength={11}
            placeholder="请输入手机号"
          />
        </Form.Item>
         <Form.Item
           label="身份证号"
           name="idCard"
           rules={[ {
             required: true,
             message: '请输入身份证号'
           },
             {
               validator: validateIdCard
             } ]}
           validateFirst={true}
         >
          <Input
            maxLength={18}
            placeholder="请输入身份证号"
          />
        </Form.Item>

          <Form.Item
            name="inchPhoto"
            label="照片"
            size={1}
            rules={[ { required: true } ]}
            extra="支持上传PNG、JPG、JPEG格式，大小不超过1MB"
            getValueFromEvent={file => file?.fileUrl}
            getValueProps={value => ({
              value: value
                ? { fileUrl: value }
                : undefined
            })}
          >
            <ImageUploader
              wh="0*0"
              data={{
                appKey: window.process.env.app.appKey,
                appName: window.process.env.app.appName
              }}
              action={`${window.process.env.app.API_HOST}/attachment/files/upload-simple`}
              version="v2"
              fieldName="file"
              size={1024}
            />
          </Form.Item>

        {/*<Form.Item*/}
        {/*  name="urlpdf"*/}
        {/*  label="照片"*/}
        {/*  rules={[{required: true}]}*/}
        {/*  extra="支持上传PNG、JPG、JPEG格式，大小不超过2MB"*/}
        {/*  getValueFromEvent={file => file?.fileUrl}*/}
        {/*  getValueProps={value => ({*/}
        {/*    value: value*/}
        {/*      ? { fileUrl: value }*/}
        {/*      : undefined*/}
        {/*  })}*/}
        {/*>*/}
        {/*     <FileUploader*/}
        {/*       preview={true}*/}
        {/*       fieldName="file"*/}
        {/*       accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,image/jpeg,image/png,application/x-tar,application/zip,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/x-zip-compressed"*/}
        {/*       buttonProps={{ type: 'primary' }}*/}
        {/*       action={`${window.process.env.app.API_HOST}/attachment/files/upload-simple`}*/}
        {/*       version="v2"*/}
        {/*     >上传文件</FileUploader>*/}
        {/*  </Form.Item>*/}
        </Form>
    </Modal>
  );
};

export default Connect([ NS_EXAM_PLAN ], true)(AddTestTakersModal);

