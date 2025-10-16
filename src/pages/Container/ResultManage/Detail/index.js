import React, { useState } from "react";
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { tools } from "@cqsjjb/jjb-common-lib";
import { Card, Descriptions, Image, Modal, message } from "antd";
import Table from "@cqsjjb/jjb-react-admin-component/Table";
import TableAction from "@cqsjjb/jjb-react-admin-component/TableAction";
import { Permission } from "@cqsjjb/jjb-common-decorator/permission";

import { NS_RESULT_MANAGE } from "~/enumerate/namespace";
import { faceTypeEnumMap } from "~/enumerate/constant";

import ViewRecord from "../ViewRecord";
import ModifyModal from "../components/ModifyModal";

import "./index.less";
import { deleteLog, getFaceLog, verifyLog } from '../../../../api/resultManage';

const Detail = (props) => {
  const studentId = tools.routerParamQuery().studentId;
  const { totalCount, studentDetail, studentSubjectList, faceLogList, loading } =
    props.resultManage;
  const [currentRecord, setCurrentRecord] = useState({});
  const [viewRecordVisible, setViewRecordVisible] = useState(false);
  const [modifyModalConfig, setModifyModalConfig] = useState({
    visible: false,
  });

  const getList = (params) => {
    tools
      .routerParamMerge({
        ...tools.routerParamQuery(),
        ...params,
      })
      .then(() => props.studentSubjectScoreAction(tools.routerParamQuery()));
  };

  const handleViewRecord = (record) => {
    setCurrentRecord(record);
    setViewRecordVisible(true);
  };

  const getFaceLog=()=>{
    props.getFaceLog({
      studentId,
    });
  }

  React.useEffect(() => {
    getList({
      studentId,
      pageIndex: 1,
      pageSize: 10,
    });
    props.studentDetailAction({
      id: studentId,
    });
    getFaceLog()
  }, []);
  return (
    <div className="result-manage-detail-container">
      <Card title="考生信息" className="margin-bottom">
        <Descriptions column={3}>
          <Descriptions.Item label="姓名">
            {studentDetail?.name}
          </Descriptions.Item>
          <Descriptions.Item label="准考证号">
            {studentDetail?.admissionCode}
          </Descriptions.Item>
          <Descriptions.Item label="身份证号">
            {studentDetail?.idCard}
          </Descriptions.Item>
          <Descriptions.Item label="手机号">
            {studentDetail?.phone}
          </Descriptions.Item>
          <Descriptions.Item label="寸照">
            <Image alt="" src={studentDetail?.inchPhoto} width={65} />
          </Descriptions.Item>
          <Descriptions.Item label="考试岗位">
            {studentDetail?.postName}
          </Descriptions.Item>
          <Descriptions.Item label="考试方式">
            {studentDetail?.examTypeNames}
          </Descriptions.Item>
          <Descriptions.Item label="考试计划名称">
            {studentDetail?.planName}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <Card title="成绩详情" className="margin-bottom">
        <Table
          rowKey="id"
          columns={[
            {
              title: "考试科目",
              dataIndex: "subjectName",
              width: 180,
              ellipsis: true,
            },
            {
              title: "考试成绩",
              dataIndex: "resultScore",
              width: 180,
              ellipsis: true,
            },
            {
              title: "考试时间",
              dataIndex: "startTime",
              width: 180,
              ellipsis: true,
            },
            {
              title: "考试地点",
              dataIndex: "examPoints",
              width: 180,
              ellipsis: true,
            },
            {
              title: "考试次数",
              dataIndex: "examTimes",
              width: 180,
              ellipsis: true,
            },
            {
              title: "正考成绩",
              dataIndex: "preliminaryExamScore",
              width: 180,
              ellipsis: true,
            },
            {
              title: "补考成绩",
              dataIndex: "makeUpScore",
              width: 180,
              ellipsis: true,
            },
            {
              title: "成绩状态",
              dataIndex: "status",
              render: (_, record) => {
                return (
                  <>
                    {record.status === "NONE" && (
                      <div className="font-color-global-orange">未考试</div>
                    )}
                    {record.status === "NORMAL" && (
                      <div className="font-color-global-green">正常</div>
                    )}
                    {record.status === "ABNORMAL" && (
                      <div className="font-color-global-red">异常</div>
                    )}
                  </>
                );
              },
              width: 180,
              ellipsis: true,
            },
            {
              title: "测评记录",
              dataIndex: "record",
              render: (_, record) => (
                <TableAction>
                  {record.outExamTheoryAnswerCo && (
                    <a onClick={() => handleViewRecord(record)}>查看</a>
                  )}
                </TableAction>
              ),
            },
          ]}
          dataSource={studentSubjectList}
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
      </Card>
      <Card title="考试日志" className="margin-bottom">
        <Table
          rowKey="id"
          columns={[
            {
              title: "记录时间",
              dataIndex: "createTime",
              width: 260,
            },
            {
              title: "记录行为",
              dataIndex: "behaviorEnum",
              width: 260,
              render: (_, record) => {
                return faceTypeEnumMap[record.behaviorEnum];
              },
            },
            {
              title: "说明",
              dataIndex: "behaviorContent",
            },
            {
              title: "照片",
              dataIndex: "photo",
              width: 260,
              render: (_, record) => {
                if (record.photo) {
                  return <Image src={record.photo} width={60} height={40} />;
                }
              },
            },
            {
              fixed: "right",
              width: 180,
              title: "操作",
              render: (_, record) => (
                <TableAction>
                  {props.permission(
                    "exam_manage_result_manage_detail_modify",
                  ) && (
                    <a
                      onClick={() => {
                        setModifyModalConfig({
                          visible: true,
                          record: record,
                        });
                      }}
                    >
                      修改
                    </a>
                  )}
                  {props.permission(
                    "exam_manage_result_manage_detail_delete",
                  ) && (
                    <a
                      onClick={() => {
                        Modal.confirm({
                          icon: null,
                          title: "删除考试日志",
                          content: `确定删除改考试日志`,
                          onOk: () => {
                            return new Promise((resolve, reject) => {
                              props.deleteLog({ id: record.id }).then((res) => {
                                if (res.success) {
                                  message.success("删除成功");
                                  resolve()
                                  getFaceLog()
                                }
                                else{
                                  reject()
                                }
                              });
                            })
                          },
                        });
                      }}
                    >
                      删除
                    </a>
                  )}
                </TableAction>
              ),
            },
          ]}
          dataSource={faceLogList}
          pagination={false}
        />
      </Card>
      {viewRecordVisible && (
        <ViewRecord
          record={currentRecord}
          visible={viewRecordVisible}
          title={`${studentDetail?.planName}-${currentRecord.subjectName}`}
          onCancel={() => setViewRecordVisible(false)}
        />
      )}
      {modifyModalConfig.visible && (
        <ModifyModal
          record={modifyModalConfig.record}
          onCancel={() => setModifyModalConfig({ visible: false })}
          verifyLog={props.verifyLog}
          getFaceLog={getFaceLog}
          loading={loading}
        />
      )}
    </div>
  );
};
export default Connect([NS_RESULT_MANAGE], true)(Permission(Detail));
