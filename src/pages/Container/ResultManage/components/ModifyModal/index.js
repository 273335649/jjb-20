import React, { useState, useEffect } from "react";
import { Modal, Upload, Form, Image, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { verifyLog } from '../../../../../api/resultManage';

export default ({ onCancel, record, verifyLog, getFaceLog,loading }) => {
  const [form] = Form.useForm();
  const [imgConfig, setImgConfig] = useState({
    src: "",
    visible: false,
  });

  useEffect(() => {
    if(record.photo){
      form.setFieldsValue({
        photo: [
          {
            url: record.photo,
            status: "done",
            uid: "-1",
            name: "image.png",
          },
        ],
      })
    }
    form.setFieldValue('id', record.id)
  }, []);

  const onOk=()=>{
    const { photo, id}= form.getFieldsValue();
      verifyLog({
        photo: photo.length? photo[0].url : '',
        id
      }).then((res)=>{
        if(res.success){
          getFaceLog();
          onCancel()
        }
        else{
          message.error(res.errMessage)
        }
      })
  }

  return (
    <Modal open onCancel={onCancel} destroyOnClose title="修改考试日志" confirmLoading={loading} onOk={onOk}>
      <Form form={form} layout={"vertical"}>
        <Form.Item name='id' noStyle />
        <Form.Item
          name="photo"
          getValueFromEvent={(e) => {
            return e?.fileList.map((e) => {
              return {
                url: e.response?.data.fileUrl || e.url,
                status: e.status,
                uid: e.uid,
              };
            });
          }}
          layout="horizontal"
          valuePropName="fileList"
        >
          <Upload
            accept={"image/png,image/jpeg,image/jpg"}
            maxCount={1}
            listType="picture-card"
            action={`${window.process.env.app.API_HOST}/attachment/files/upload-speed-simple`}
            onPreview={(e) => {
              setImgConfig({
                visible: true,
                src: e.url,
              });
            }}
          >
            <PlusOutlined />
          </Upload>
        </Form.Item>
      </Form>
      <Image
        width={200}
        style={{ display: "none" }}
        src={imgConfig.src}
        preview={{
          visible: imgConfig.visible,
          src: imgConfig.src,
          onVisibleChange: (visible) => {
            if (!visible) {
              setImgConfig({
                visible: false,
                src: "",
              });
            }
          },
        }}
      />
    </Modal>
  );
};
