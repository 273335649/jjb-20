import React from "react";
import PageLayout from "jjb-react-admin-component-new/PageLayout";
import SearchForm from "@cqsjjb/jjb-react-admin-component/SearchForm";
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import TableAction from "@cqsjjb/jjb-react-admin-component/TableAction";
import ControlWrapper from "@cqsjjb/jjb-react-admin-component/ControlWrapper";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { SettingOutlined } from "@ant-design/icons";
import { Permission } from "@cqsjjb/jjb-common-decorator/permission";
import { Button, Form, Select, TreeSelect, Space, Modal } from "antd";
import { AntdTableFuncControl } from "@cqsjjb/jjb-common-decorator/antd";
import { Interpolation as Namespace } from "@cqsjjb/jjb-common-decorator/namespace";

import { InjectContext } from "~/enumerate/context";
import { NS_RESULT_MANAGE, NS_GLOBAL } from "~/enumerate/namespace";

import SendModal from "../components/SendModal";
import { deleteResult, sendExamActionBatch } from '../../../../api/resultManage';

const List = AntdTableFuncControl(
  Namespace(
    Permission((props) => {
      const context = React.useContext(InjectContext);
      const { loading, totalCount, resultList } = props.resultManage;
      const { postGlobalTree } = props.global;
      const table = React.useRef();
      const [form] = Form.useForm();
      const [showSend, setShowSend] = React.useState(false);
      const [selection, setSelection] = React.useState([]);
      const [selectionRow, setSelectionRow] = React.useState([]);
      const getList = (params) => {
        tools
          .routerParamMerge({
            ...tools.routerParamQuery(),
            ...params,
          })
          .then(() => props.getResultManageAction(tools.routerParamQuery()));
      };
      React.useEffect(() => {
        props.getGlobalPostTreeAction();
        getList({
          pageIndex: 1,
          pageSize: 10,
        });
      }, []);
      const send = (value) => {
        context.modal.confirm({
          title: "推送",
          content: "是否确认将成绩推送至考务应用？",
          okButtonProps: {
            loading,
          },
          onOk: () => {
            props.sendExamAction(value).then((resp) => {
              if (resp.success) {
                context.message.success("推送成功");
                getList();
              }
            });
          },
        });
      };

      const handleBatchSend=()=>{
        if(selection.length){
          context.modal.confirm({
            title: "推送",
            content: "是否确认将成绩推送至考务应用？",
            okButtonProps: {
              loading,
            },
            onOk: () => {
              props.sendExamActionBatch({ids: selectionRow.map(item=>item.studentId)}).then((resp) => {
                if (resp.success) {
                  context.message.success("推送成功");
                  getList();
                }
              });
            },
          });
        }
        else{
          context.message.error("请选择要推送的记录")
        }
      }

      const handleDelete=(record)=>{
        Modal.confirm({
          title: '成绩删除题型',
          content: '确定删除该考试成绩?确认删除后将重置该次考试的考试成绩、考试次数，并删除该次考试的考试日志',
          okButtonProps: {
            loading
          },
          onOk: () => {
            props.deleteResult({id: record.id}).then((resp) => {
              if (resp.success) {
                context.message.success("删除成功");
                getList();
              }
            });
          }
        });
      }


      const { submitTimeSortType } = tools.router.query;
      return (
        <PageLayout
          title="成绩管理"
          extra={
            <Space>
              <Button type={"primary"} onClick={handleBatchSend}>批量推送</Button>
              {props.permission("exam_manage_result_manage_list_001") && (
                <Button
                  type="primary"
                  icon={<SettingOutlined />}
                  onClick={() => setShowSend(true)}
                >
                  {props.insert("exam_manage_result_manage_list_001")}
                </Button>
              )}
            </Space>
          }
        >
          <SearchForm
            form={form}
            loading={loading}
            formLine={[
              <Form.Item noStyle name="postCode">
                <TreeSelect
                  allowClear
                  style={{
                    width: "100%",
                  }}
                  treeData={postGlobalTree}
                  fieldNames={{
                    label: "postName",
                    value: "postCode",
                  }}
                  placeholder="请选择"
                />
              </Form.Item>,
              <Form.Item noStyle name="resultStatus">
                <ControlWrapper.Select
                  allowClear
                  label="考试结果"
                  placeholder="请选择考试结果"
                >
                  <Select.Option value="PASS">合格</Select.Option>
                  <Select.Option value="NOTPASS">不合格</Select.Option>
                </ControlWrapper.Select>
              </Form.Item>,
              <Form.Item noStyle name="status">
                <ControlWrapper.Select
                  allowClear
                  label="成绩状态"
                  placeholder="请选择成绩状态"
                >
                  <Select.Option value="NORMAL">正常</Select.Option>
                  <Select.Option value="ABNORMAL">异常</Select.Option>
                </ControlWrapper.Select>
              </Form.Item>,
              <Form.Item noStyle name="sendStatus">
                <ControlWrapper.Select
                  allowClear
                  label="推送状态"
                  placeholder="请选择推送状态"
                >
                  <Select.Option value="SUCCESS">推送成功</Select.Option>
                  <Select.Option value="NONE">未推送</Select.Option>
                  <Select.Option value="FAILED">推送失败</Select.Option>
                  <Select.Option value="SEND">推送中</Select.Option>
                </ControlWrapper.Select>
              </Form.Item>,
              <Form.Item noStyle name="searchName">
                <ControlWrapper.Input
                  allowClear
                  placeholder="姓名、准考证、身份证号、考试计划名称查询"
                />
              </Form.Item>,
            ]}
            onReset={() =>
              getList({
                searchName: "",
                resultStatus: "",
                status: "",
                postCode: "",
              })
            }
            onFinish={(values) => getList(values)}
          />
          <Table
            ref={table}
            rowKey="id"
            rowSelection={{
              selectedRowKeys: selection,
              onChange: (selectedRowKeys, selectedRows) => {
                setSelection(selectedRowKeys);
                setSelectionRow(selectedRows);
              },
              getCheckboxProps: (record) => ({
                disabled: !["NONE", "FAILED"].includes(record.sendStatus),
              }),
            }}
            loading={{
              tip: "加载中...",
              spinning: loading,
            }}
            columns={[
              {
                width: 60,
                title: "序号",
                render: (_, values, index) => {
                  const page = parseInt(
                    tools.routerParamQuery().pageIndex || 1,
                  );
                  const size = parseInt(
                    tools.routerParamQuery().pageSize || 10,
                  );
                  return (page - 1) * size + index + 1;
                },
              },
              {
                ellipsis: true,
                width: 160,
                title: "姓名",
                dataIndex: "studentName",
              },
              {
                ellipsis: true,
                width: 160,
                title: "岗位",
                dataIndex: "postName",
              },
              {
                ellipsis: true,
                width: 160,
                title: "准考证号",
                dataIndex: "studentAdmissionCode",
              },
              {
                ellipsis: true,
                width: 160,
                title: "身份证号",
                dataIndex: "studentIdCard",
              },
              {
                ellipsis: true,
                width: 160,
                title: "考试计划名称",
                dataIndex: "planName",
              },
              {
                ellipsis: true,
                width: 160,
                title: "参考时间",
                dataIndex: "startTime",
              },
              {
                ellipsis: true,
                width: 160,
                title: "交卷时间",
                sorter: true,
                sortOrder: submitTimeSortType
                  ? `${submitTimeSortType.toLowerCase()}end`
                  : null,
                dataIndex: "submitTime",
              },
              {
                ellipsis: true,
                title: "试卷总分",
                dataIndex: "sumScore",
              },
              {
                ellipsis: true,
                width: 160,
                title: "推送状态",
                dataIndex: "sendStatus",
                render: (_, { sendStatus }) => (
                  <>
                    {sendStatus === "SUCCESS" && (
                      <div className="font-color-global-green">推送成功</div>
                    )}
                    {sendStatus === "NONE" && (
                      <div className="font-color-global-orange">未推送</div>
                    )}
                    {sendStatus === "FAILED" && (
                      <div className="font-color-global-red">推送失败</div>
                    )}
                    {sendStatus === "SEND" && (
                      <div className="font-color-global-orange">推送中</div>
                    )}
                  </>
                ),
              },
              {
                ellipsis: true,
                width: 160,
                title: "考试结果",
                dataIndex: "resultStatus",
                render: (_, { resultStatus }) => (
                  <>
                    {resultStatus === "NONE" && (
                      <div className="font-color-global-orange">待考试</div>
                    )}
                    {resultStatus === "PASS" && (
                      <div className="font-color-global-green">合格</div>
                    )}
                    {resultStatus === "NOTPASS" && (
                      <div className="font-color-global-red">不合格</div>
                    )}
                  </>
                ),
              },
              {
                ellipsis: true,
                width: 160,
                title: "成绩状态",
                dataIndex: "status",
                render: (_, { status }) => (
                  <>
                    {status === "NONE" && (
                      <div className="font-color-global-orange">未开考</div>
                    )}
                    {status === "NORMAL" && (
                      <div className="font-color-global-green">正常</div>
                    )}
                    {status === "ABNORMAL" && (
                      <div className="font-color-global-red">异常</div>
                    )}
                  </>
                ),
              },
              {
                fixed: "right",
                width: 200,
                title: "操作",
                render: (_, record) => (
                  <TableAction>
                    <Button
                      type="link"
                      onClick={() =>
                        props.history.push(
                          `./detail?studentId=${record.studentId}`,
                        )
                      }
                    >
                      详情
                    </Button>
                    {record.status === "NORMAL" && ["NONE", "FAILED"].includes(record.sendStatus)&& (
                      <Button type="link" onClick={() => send(record)}>
                        推送
                      </Button>
                    )}
                    {props.permission('exam_manage_result_manage_list_delete') &&
                      <Button
                        type="link"
                        onClick={() => {
                          handleDelete(record);
                        }}
                      >
                        删除
                      </Button>
                    }

                  </TableAction>
                ),
              },
            ]}
            dataSource={resultList}
            onChange={(pagination, filters, sorter, extra) => {
              getList({
                pageIndex: pagination.current,
                pageSize: pagination.pageSize,
                submitTimeSortType: sorter?.order
                  ?.replace?.("end", "")
                  ?.toUpperCase?.(),
              });
            }}
            pagination={{
              total: totalCount,
              showQuickJumper: true,
              showSizeChanger: true,
              showTotal: (total) => `共${total}条数据`,
              current: parseInt(tools.routerParamQuery().pageIndex || 1),
              pageSize: parseInt(tools.routerParamQuery().pageSize || 10),
              onChange: (pageIndex, pageSize) =>
                getList({
                  pageIndex,
                  pageSize,
                }),
            }}
          />
          {showSend && <SendModal close={() => setShowSend(false)} />}
        </PageLayout>
      );
    }),
  ),
);
export default Connect([NS_RESULT_MANAGE, NS_GLOBAL], true)(List);
