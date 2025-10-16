import React from 'react';
import PropTypes from 'prop-types';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { CloudUploadOutlined, DownloadOutlined } from '@ant-design/icons';
import { Button, Empty, Modal, Result, Space, Spin, Steps, Upload } from 'antd';

import { downloadFile } from '~/enumerate/tools';
import { InjectContext } from '~/enumerate/context';
import { NS_EXAM_RES } from '~/enumerate/namespace';
import { DIFFICULTY_TYPE_ENUM } from '~/enumerate/types';

import PracticalDetail from '../PracticalDetail';

import './index.less';

// 文件上传
const Uploader = props => {
  return (
    <div className="uploader-box">
      <div className="template">
        {props.title}
        <Button
          ghost
          type="primary"
          icon={<DownloadOutlined />}
          onClick={() => props.onDownload(props.type)}
        >
          {`${props.title}模版下载`}
        </Button>
      </div>
      <Upload.Dragger
        action={`${window.process.env.app.API_HOST}${props.action}`}
        accept="application/vnd.ms-excel,application/msexcel,application/x-msexcel,application/x-ms-excel,application/x-excel,application/x-dos_ms_excel,application/xls,application/x-xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        headers={{
          token: window.sessionStorage.token || sessionStorage.getItem('token')
        }}
        maxCount={1}
        className="uploader-dragger-box"
        onChange={info => {
          if (
            info.file.status === 'done' &&
            !tools.toObject(info.file.response).success
          ) {
            props.context.message.error(
              tools.toObject(info.file.response).errMessage
            );
          }
          if (tools.toObject(info.file.response).success) {
            props.onNext(info.file.response.data);
          }
        }}
      >
        <p className="ant-upload-drag-icon">
          <CloudUploadOutlined />
        </p>
        <p className="ant-upload-text">请将文件拖拽到此区域，或选择文件上传</p>
        <Button
          type="primary"
          style={{
            marginTop: 16
          }}
        >
          选择文件
        </Button>
      </Upload.Dragger>
    </div>
  );
};
const Confirm = props => {
  const tagEnum = {
    SINGLE_CHOICE: {
      label: '单选题',
      color: 'rgb(45, 171, 152)',
      bgColor: 'rgba(45, 171, 152, 0.1)'
    },
    MULTIPLE_CHOICE: {
      label: '多选题',
      color: 'rgb(0, 82, 217)',
      bgColor: 'rgba(0, 82, 217, 0.09)'
    },
    JUDGE: {
      label: '判断题',
      color: 'rgb(255, 163, 0)',
      bgColor: 'rgba(255, 163, 0, 0.34)'
    },
    PRACTICAL_OPERATION: {
      label: '实操题',
      color: 'rgb(145, 145, 226)',
      bgColor: 'rgba(145, 145, 226, 0.16)'
    }
  };
  const { currentTabs, importResult } = props;
  const getCurrentList = () => {
    return currentTabs === 1 ?
        tools.toArray(importResult.sucCoList)
      : tools.toArray(importResult.failCoList);
  };
  return (
    <div className="confirm-box">
      <div className="confirm-box-tabs">
        <span
          className={`${currentTabs === 1 ? 'active' : ''}`}
          onClick={() => props.onTabsChange(1)}
        >
          上传成功（{tools.toArray(importResult.sucCoList).length}）
        </span>
        <span
          className={`${currentTabs === 2 ? 'active' : ''}`}
          onClick={() => props.onTabsChange(2)}
        >
          上传失败（{tools.toArray(importResult.failCoList).length}）
        </span>
      </div>
      <div className="confirm-box-content">
        {!getCurrentList().length ?
          <Empty description="暂无数据~" />
        : getCurrentList().map((i, index) => (
            <div
              key={index}
              className="confirm-box-content-item"
            >
              <div
                style={{
                  color: tagEnum[i.questionTypeEnum]?.color,
                  background: tagEnum[i.questionTypeEnum]?.bgColor
                }}
                className="item-tag"
              >
                {tagEnum[i.questionTypeEnum]?.label || '--'}
              </div>
              <div
                style={{
                  marginTop: 16
                }}
              >
                {i.questionStem || '--'}
              </div>
              {i.questionTypeEnum === 'PRACTICAL_OPERATION' ?
                tools.toArray(i.optionsList).map((i, index) => (
                  <PracticalDetail
                    key={index}
                    optionItem={i.optionItem}
                    dataSource={i.options}
                  />
                ))
              : <React.Fragment>
                  {i.questionTypeEnum !== 'JUDGE' && (
                    <div
                      style={{
                        marginTop: 16
                      }}
                    >
                      {tools.toArray(i.options).map((item, index) => (
                        <div key={index}>
                          {item.optionNum || '--'}.{item.optionName || '--'}
                        </div>
                      ))}
                    </div>
                  )}
                  <div
                    style={{
                      marginTop: 16
                    }}
                  >
                    <span>答案：</span>
                    <span>
                      {tools
                        .toArray(
                          tools
                            .toArray(i.options)
                            .filter(item => item.rightEnum === 'TRUE')
                        )
                        .map(item =>
                          i.questionTypeEnum === 'JUDGE' ?
                            item.optionName
                          : item.optionNum
                        )
                        .join('')}
                    </span>
                  </div>
                </React.Fragment>
              }
              <div
                style={{
                  marginTop: 16
                }}
              >
                难度：{DIFFICULTY_TYPE_ENUM[i.difficulty]}
              </div>
              <div
                style={{
                  marginTop: 16
                }}
              >
                标签：
                {i.labelNames}
              </div>
              {i.questionTypeEnum !== 'PRACTICAL_OPERATION' && (
                <div
                  style={{
                    marginTop: 16
                  }}
                >
                  试题解析：
                  {i.questionAnalysis}
                </div>
              )}
              <div
                style={{
                  display:
                    Array.isArray(i?.relMediaCodeList) ? 'inline-block' : (
                      'none'
                    ),
                  width: '100%'
                }}
              >
                关联视频：{i.relMediaCodeList?.toString()}
              </div>
              {i.reason && (
                <div
                  style={{
                    color: '#ff7474',
                    marginTop: 16
                  }}
                >
                  失败原因：
                  {i.reason}
                </div>
              )}
            </div>
          ))
        }
      </div>
    </div>
  );
};
@Connect([NS_EXAM_RES], true)
class ModalImport extends React.Component {
  static contextType = InjectContext;
  state = {
    type: 1,
    file: null,
    steps: 0,
    loading: false,
    currentTabs: 1,
    importResult: {},
    importSucRes: {}
  };

  /**
   * 理论模板数据配置
   * @return {*}
   */
  get importTheoryTemplate() {
    return this.props.examRes.importTemplateTheory;
  }

  /**
   * 实操模板数据配置
   * @return {*}
   */
  get importParticTemplate() {
    return this.props.examRes.importTemplatePartic;
  }
  componentDidMount() {
    this.props.importTheoryTemplateAction({
      ruleCode: 'res_question_import_theory'
    });
    this.props.importParticTemplateAction({
      ruleCode: 'res_question_import_partic'
    });
  }
  onDownload(type) {
    downloadFile('/base/excels/down-load', {
      id:
        type === 1 ? this.importTheoryTemplate.id : this.importParticTemplate.id
    }).catch(e => {
      this.context.message.error(e.toString());
    });
  }
  render() {
    const { confirmLoading, importTemplateLoading } = this.props.examRes;
    return (
      <Modal
        open
        centered
        destroyOnHidden
        title="批量导入试题"
        width={900}
        okText="确认上传"
        footer={
          <Space>
            <Button
              loading={confirmLoading || importTemplateLoading}
              onClick={() => this.props.close()}
            >
              关闭
            </Button>
            {this.state.steps === 1 && (
              <Button
                type="primary"
                loading={confirmLoading || importTemplateLoading}
                onClick={() =>
                  this.setState(
                    {
                      importResult: {}
                    },
                    () =>
                      this.setState({
                        steps: 0
                      })
                  )
                }
              >
                选择文件重新上传
              </Button>
            )}
            {this.state.steps === 1 && (
              <Button
                type="primary"
                loading={confirmLoading || importTemplateLoading}
                onClick={() =>
                  this.props
                    .importQuestionAction({
                      categorizeId: this.props.categorizeId,
                      importAddList: this.state.importResult.sucCoList.map(
                        v => ({
                          ...v,
                          bizTypeEnum: 'PUBLIC'
                        })
                      )
                    })
                    .then(res => {
                      if (res.success) {
                        this.setState(
                          {
                            importSucRes: res.data
                          },
                          () =>
                            this.setState({
                              steps: 2
                            })
                        );
                      }
                    })
                }
              >
                导入成功试题
              </Button>
            )}
            {this.state.steps === 2 && (
              <Button
                type="primary"
                loading={confirmLoading || importTemplateLoading}
                onClick={() =>
                  this.setState(
                    {
                      importResult: {}
                    },
                    () =>
                      this.setState({
                        steps: 0
                      })
                  )
                }
              >
                继续导入
              </Button>
            )}
          </Space>
        }
        className="exam-res-modal-import"
        maskClosable={false}
        confirmLoading={confirmLoading || importTemplateLoading}
        onCancel={() => this.props.close()}
      >
        <Steps
          items={[
            {
              title: '上传试题文件'
            },
            {
              title: '检查试题'
            },
            {
              title: '导入试题至题库'
            }
          ]}
          current={this.state.steps}
        />
        <Spin spinning={importTemplateLoading || confirmLoading}>
          <div className="exam-res-modal-import-body">
            {this.state.steps === 0 && (
              <div className="exam-res-modal-import-changes">
                <Uploader
                  type={1}
                  title="理论试题"
                  action="/res/questions/importQuestion/v1"
                  context={this.context}
                  onNext={value =>
                    this.setState(
                      {
                        importResult: value
                      },
                      () =>
                        this.setState({
                          steps: 1
                        })
                    )
                  }
                  onDownload={type => this.onDownload(type)}
                />
                <Uploader
                  type={2}
                  title="实操试题"
                  action="/res/questions/importQuestion/v2"
                  context={this.context}
                  onNext={value =>
                    this.setState(
                      {
                        importResult: value
                      },
                      () =>
                        this.setState({
                          steps: 1
                        })
                    )
                  }
                  onDownload={type => this.onDownload(type)}
                />
              </div>
            )}
            {this.state.steps === 1 && (
              <Confirm
                currentTabs={this.state.currentTabs}
                importResult={this.state.importResult}
                onTabsChange={v => {
                  if (v !== this.state.currentTabs) {
                    this.setState({
                      currentTabs: v
                    });
                  }
                }}
              />
            )}
            {this.state.steps === 2 && (
              <Result
                title="导入成功"
                status="success"
                subTitle={
                  <Space
                    style={{
                      color: '#222222',
                      fontSize: 14,
                      width: '100%'
                    }}
                    direction="vertical"
                  >
                    <div>
                      已导入
                      <span
                        style={{
                          color: 'rgb(74, 135, 253)'
                        }}
                      >
                        {this.state.importSucRes.totalCount}
                      </span>
                      道试题
                    </div>
                    {!this.state.importSucRes.practicalCount && [
                      <div>
                        单选题
                        <span
                          style={{
                            color: 'rgb(74, 135, 253)'
                          }}
                        >
                          {this.state.importSucRes.singleCount}
                        </span>
                        道
                      </div>,
                      <div>
                        多选题
                        <span
                          style={{
                            color: 'rgb(74, 135, 253)'
                          }}
                        >
                          {this.state.importSucRes.multipleCount}
                        </span>
                        道
                      </div>,
                      <div>
                        判断题
                        <span
                          style={{
                            color: 'rgb(74, 135, 253)'
                          }}
                        >
                          {this.state.importSucRes.judgeCount}
                        </span>
                        道
                      </div>
                    ]}
                    {(this.state.importSucRes.practicalCount ||
                      this.state.importSucRes.practicalCount === 0) && (
                      <div>
                        实操题
                        <span
                          style={{
                            color: 'rgb(74, 135, 253)'
                          }}
                        >
                          {this.state.importSucRes.practicalCount}
                        </span>
                        道
                      </div>
                    )}

                    <div
                      style={{
                        paddingTop: 16,
                        fontSize: 24,
                        color: 'rgba(0, 0, 0, 0.88)'
                      }}
                    >
                      关联视频
                    </div>

                    <div>
                      关联成功
                      <span
                        style={{
                          color: 'rgb(74, 135, 253)'
                        }}
                      >
                        {this.state.importSucRes.relSuccessCount}
                      </span>
                      个
                    </div>
                    <div>
                      关联失败
                      <span
                        style={{
                          color: 'rgb(74, 135, 253)'
                        }}
                      >
                        {this.state.importSucRes.relFailCount}
                      </span>
                      个
                    </div>
                    <div>
                      待审核、审核中、已备案的视频无法关联，以下是关联失败的视频编码：
                      <div
                        style={{
                          width: '100%',
                          paddingTop: 16
                        }}
                      >
                        {(this.state.currentTabs === 1 ?
                          tools.toArray(this.state?.importResult?.sucCoList)
                        : tools.toArray(this.state?.importResult?.failCoList)
                        )?.map(key => key.relMediaCodeList?.toString())}
                      </div>
                    </div>
                  </Space>
                }
              />
            )}
          </div>
        </Spin>
      </Modal>
    );
  }
}
ModalImport.propTypes = {
  categorizeId: PropTypes.any.isRequired,
  close: PropTypes.func.isRequired
};
export default ModalImport;
