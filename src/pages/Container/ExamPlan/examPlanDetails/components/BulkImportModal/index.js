import React from 'react';
import { Button, Modal, Upload } from 'antd';
import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { CloudUploadOutlined, DownloadOutlined } from '@ant-design/icons';

import { InjectContext } from '~/enumerate/context';
import { NS_GLOBAL } from '~/enumerate/namespace';

import { downloadFile } from '~/enumerate/tools';

import './index.less';

const AddUser = props => {
  const context = React.useContext(InjectContext);

  const onDownload = (type) => {
    props.getExcelModleUrlAction().then(res=>{
      if (res.success){
        const {url,name} =res.data
        downloadFile(url,name);
      }
    })
  //   // downloadFile('/base/excels/down-load', {
  //   //   id: 'live_user_import'
  //   // }).catch(e => {
  //   //   context.message.error(e.toString());
  //   // });
  //   console.log('导出模板');
  //   window.base?.call?.batchExport({
  //     // query: tools.routerParamQuery(),
  //     code: 'order-live_user_import',
  //     query: { id: '1830435408997834753' },
  //     onSuccess: () => {
  //       context.message.success('正在导出，请稍后');
  //     },
  //     onFiled: () => {
  //       context.message.error('导出失败！');
  //     }
  //   });
  };

  return (
    <Modal
      open
      title="批量导入"
      onCancel={() => props?.onCancel()}
      footer={() => null}
    >
      <div className="uploader-box">
        <div className="template">
          <Button
            ghost
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => onDownload()}
          >
            模版下载
          </Button>
        </div>
        <Upload.Dragger
          className="uploader-dragger-box"
          maxCount={1}
          // data={{ planId: tools.routerParamQuery().planId }}
          action={`${window.process.env.app.API_HOST}/exam-manage/admin/students/importExcel/${tools.routerParamQuery().planId}`}
          headers={{ token: window.sessionStorage.token || sessionStorage.getItem('token') }}
          accept="application/vnd.ms-excel,application/msexcel,application/x-msexcel,application/x-ms-excel,application/x-excel,application/x-dos_ms_excel,application/xls,application/x-xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={info => {
            if (info.file.status === 'done' && !tools.toObject(info.file.response).success) {
              context.message.error(tools.toObject(info.file.response).errMessage);
            }
            if (tools.toObject(info.file.response).success) {
              context.message.success('导入成功！');
              props?.onCancel();
            }
          }}
        >
          <p className="ant-upload-drag-icon">
            <CloudUploadOutlined />
          </p>
          <p className="ant-upload-text">请将文件拖拽到此区域，或选择文件上传</p>
          <Button
            type="primary"
            style={{ marginTop: 16 }}
          >
            选择文件
          </Button>
        </Upload.Dragger>
      </div>
    </Modal>
  );
};

export default Connect([ NS_GLOBAL ], true)(AddUser);

