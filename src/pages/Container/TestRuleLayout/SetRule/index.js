import React from "react";
import dayjs from "dayjs";
import Editor from "jjb-react-admin-component-new/Editor";
import PageLayout from "jjb-react-admin-component-new/PageLayout";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { PlusOutlined } from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Form,
  InputNumber,
  Radio,
  Row,
  Space,
  Switch,
  Tabs,
} from "antd";

import { InjectContext } from "~/enumerate/context";
import { NS_TEST_RULE_LAYOUT } from "~/enumerate/namespace";

import TableDnd from "../components/TableDnd";
import ConditionGroup from "../components/ConditionGroup";
import AddSubjectModal from "../components/AddSubjectModal";

import "./index.less";

const SetRule = (props) => {
  const context = React.useContext(InjectContext);
  const attentionContentEditor = React.useRef();
  const [showSubjectModal, setShowSubjectModal] = React.useState(false);
  const id = tools.routerParamQuery().id;
  const modify = tools.routerParamQuery().modify;
  const [subjectList, setSubjectList] = React.useState([]);
  const [currentData, setCurrentData] = React.useState(null);
  const [examScoreGroupRules, setExamScoreGroupRules] = React.useState([]);
  const [tabKey, setTabKey] = React.useState("beforeRule");
  const [form] = Form.useForm();
  const {
    loading,
    examRuleConfigDetail = {
      beforeRule: {
        examAttention: {}, // 考试须知
        examScoreGroupRules: {}, // 考试须知
        examSubjects: {}, // 考试须知
      },
      examCheatRule: {},
    },
  } = props.testRuleLayout;
  const handleRuleDefaultList = (list) => {
    if (list?.length) {
      return list.map((group, gIndex) => ({
        ...group,
        id: group.id || `${dayjs().valueOf()}${gIndex}`,
        examSubjectRules: group.examSubjectRules.map((sub, sIndex) => ({
          ...sub,
          id: group.id || `${dayjs().valueOf()}${gIndex}${sIndex}`,
        })),
      }));
    } else {
      return [];
    }
  };
  const getExamRule = () => {
    props
      .getExamRuleConfigAction({
        id,
      })
      .then((resp) => {
        if (resp.success) {
          setSubjectList(resp.data?.beforeRule?.examSubjects || []);
          setExamScoreGroupRules(
            handleRuleDefaultList(resp.data?.beforeRule?.examScoreGroupRules),
          );
          form.setFieldsValue({
            ...resp.data,
            notViewScoreEnum: resp.data.notViewScoreEnum === "TRUE",
            mandatoryChecks: resp.data.mandatoryChecks === "TRUE",
          });
          setTimeout(() => {
            attentionContentEditor.current.setHTML(
              resp.data?.beforeRule?.examAttention?.attentionContent,
            );
          }, 200);
        }
      });
  };
  React.useEffect(() => {
    getExamRule();
  }, []);

  // 考前设置
  const ExamBefore = () => {
    return (
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            loading={loading}
            disabled={modify === "2"}
            onClick={() =>
              form.validateFields().then((res) => {
                if (res) {
                  form.submit();
                }
              })
            }
          >
            保存
          </Button>
        </div>
        <div className="exam-form-container">
          <div className="item">
            <div className="checkbox-container">考试模式</div>
            <div className="content">
              <Form.Item name={["beforeRule", "examTypeEnum"]}>
                <Radio.Group>
                  <Space direction="vertical">
                    <Radio value="FIX">
                      <Space>
                        <div className="label">固定考试时间</div>
                        <div className="desc">
                          在规定的考试计划时间内完成考试
                        </div>
                      </Space>
                    </Radio>
                    <Radio value="ANYTIME">
                      <Space>
                        <div className="label">随到随考</div>
                        <div className="desc">
                          在规定的考试计划时间内可选择任意时间开始考试
                        </div>
                      </Space>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                noStyle
                shouldUpdate={(prevValues, curValues) => {
                  return (
                    prevValues?.beforeRule?.examTypeEnum !==
                    curValues?.beforeRule?.examTypeEnum
                  );
                }}
              >
                {({ getFieldValue }) => {
                  return (
                    getFieldValue(["beforeRule", "examTypeEnum"]) ===
                      "ANYTIME" && (
                      <Col offset={1}>
                        <Form.Item
                          label="开启考试配置"
                          name={["beforeRule", "startExamEnum"]}
                          layout={"horizontal"}
                          initialValue={"AUTO"}
                        >
                          <Radio.Group>
                            <Space direction="vertical">
                              <Radio value="AUTO">
                                <Space>
                                  <div className="label">自动开启</div>
                                  <div className="desc">
                                    系统根据考试计划中设置的考试时间（开始时间），系统自动触发考试的开启。
                                  </div>
                                </Space>
                              </Radio>
                              <Radio value="OPERATION">
                                <Space>
                                  <div className="label">手动开启</div>
                                  <div className="desc">
                                    考试计划已经存在，用户可以根据需要在考试中手动“开启考试”才能进入考试流程，过程中可暂停考试。
                                  </div>
                                </Space>
                              </Radio>
                            </Space>
                          </Radio.Group>
                        </Form.Item>
                        <Form.Item
                          label="结束考试配置"
                          name={["beforeRule", "endExamEnum"]}
                          layout={"horizontal"}
                          initialValue={"AUTO"}
                        >
                          <Radio.Group defaultValue={"AUTO"}>
                            <Space direction="vertical">
                              <Radio value="AUTO">
                                <Space>
                                  <div className="label">自动开启</div>
                                  <div className="desc">
                                    系统根据考试计划中设置的考试时间（结束时间），系统自动触发考试的结束
                                  </div>
                                </Space>
                              </Radio>
                              <Radio value="OPERATION">
                                <Space>
                                  <div className="label">手动开启</div>
                                  <div className="desc">
                                    考试计划已经存在，用户可以在考试中手动“结束考试”确认后结束整个考试流程
                                  </div>
                                </Space>
                              </Radio>
                            </Space>
                          </Radio.Group>
                        </Form.Item>
                      </Col>
                    )
                  );
                }}
              </Form.Item>
            </div>
          </div>
          <div className="item">
            <div className="checkbox-container">选择试卷</div>
            <div className="content">
              {subjectList.length > 0 && (
                <TableDnd
                  id="id"
                  columns={[
                    {
                      title: "科目名称",
                      dataIndex: "subjectName",
                    },
                    {
                      title: "考试时长（分钟）",
                      dataIndex: "examDurationType",
                      render: (examDurationType, record) => {
                        if (examDurationType === "NO_DEADLINE") {
                          return "无期限";
                        } else if (
                          examDurationType === "READ_QUESTION_DURATION"
                        ) {
                          return "读取试卷时长";
                        } else {
                          return record.examDuration;
                        }
                      },
                    },
                    {
                      title: "选择试卷",
                      dataIndex: "paperName",
                    },
                    {
                      title: "试卷类型",
                      dataIndex: "paperTypeEnum",
                      render: (paperTypeEnum) => (
                        <>
                          {paperTypeEnum === "THEORY" && "理论试卷"}
                          {paperTypeEnum === "OPERATION" && "实操试卷"}
                        </>
                      ),
                    },
                    {
                      title: "分值权重",
                      dataIndex: "scoreRatio",
                    },
                    {
                      title: "操作",
                      render: (record) => (
                        <>
                          <Button
                            type="link"
                            onClick={() => {
                              setCurrentData(record);
                              setShowSubjectModal(true);
                            }}
                          >
                            编辑
                          </Button>
                          <Button
                            type="link"
                            onClick={() =>
                              setSubjectList((list) =>
                                list.filter((v) => v.id !== record.id),
                              )
                            }
                          >
                            删除
                          </Button>
                        </>
                      ),
                    },
                  ]}
                  dataSource={subjectList}
                  setDataSource={setSubjectList}
                />
              )}

              <Button
                ghost
                size="small"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setShowSubjectModal(true)}
              >
                添加科目
              </Button>
            </div>
          </div>
          <div className="item">
            <div className="checkbox-container">分数线</div>
            <div className="content">
              <ConditionGroup
                subjectList={subjectList}
                formInterface={form}
                examScoreGroupRules={examScoreGroupRules}
                setExamScoreGroupRules={setExamScoreGroupRules}
              />
            </div>
          </div>
          <div className="item">
            <div className="checkbox-container">补考配置</div>
            <div className="content">
              <Form.Item
                label="补考方式配置"
                name={["beforeRule", "reExamEnum"]}
                layout={"horizontal"}
              >
                <Radio.Group defaultValue={"PLAN"}>
                  <Space direction="vertical">
                    <Radio value="PLAN">
                      <Space>
                        <div className="label">按计划补考</div>
                        <div className="desc">
                          用户对整个考试计划所有科目进行补考。
                        </div>
                      </Space>
                    </Radio>
                    <Radio value="SUBJECT">
                      <Space>
                        <div className="label">按科目补考</div>
                        <div className="desc">用户对单个考试科目进行补考。</div>
                      </Space>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>允许考生重新答题, 最多重复可答题次数</div>
                <div>
                  <Form.Item noStyle name={["beforeRule", "reExamNum"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      addonAfter="次"
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
              </div>
            </div>
          </div>
          <div className="item">
            <div className="checkbox-container">考试须知</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    gap: 10,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div>强制阅读考试须知</div>
                  <div>
                    <Form.Item
                      noStyle
                      name={["beforeRule", "examAttention", "readSeconds"]}
                    >
                      <InputNumber
                        allowClear
                        min={0}
                        style={{
                          width: 150,
                        }}
                        precision={0}
                        addonAfter="秒"
                        placeholder="请输入"
                      />
                    </Form.Item>
                  </div>
                  <div style={{ color: "rgba(216, 0, 27)" }}>
                    *选择0秒将自动跳过考前须知（不显示）
                  </div>
                </div>
                <div className="desc">考生阅读考试须知后，方可开始考试。</div>
                <Form.Item
                  noStyle
                  shouldUpdate={(prevValues, currentValues) => {
                    prevValues.beforeRule?.examAttention?.readSeconds !==
                      currentValues.beforeRule?.examAttention?.readSeconds;
                  }}
                >
                  {(item) => {
                    return (
                      <Form.Item
                        rules={[
                          {
                            validator: (_, value) => {
                              if (
                                item.getFieldValue([
                                  "beforeRule",
                                  "examAttention",
                                  "readSeconds",
                                ])
                              ) {
                                if (!value) {
                                  return Promise.reject("请输入考试须知");
                                } else {
                                  return Promise.resolve();
                                }
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        name={[
                          "beforeRule",
                          "examAttention",
                          "attentionContent",
                        ]}
                      >
                        <Editor
                          ref={attentionContentEditor}
                          zIndex={1}
                          uploadUrl={`${window.process.env.app.API_HOST}/attachment/files/upload-speed-simple`}
                          placeholder="请输入"
                          uploadHeaders={{
                            token: window.sessionStorage.getItem("token"),
                          }}
                          uploadFileName="file"
                          uploadFileSize={10240 * 1024}
                          uploadCustomRequest={(e) =>
                            Promise.resolve(e.data.fileUrl)
                          }
                        />
                      </Form.Item>
                    );
                  }}
                </Form.Item>
              </div>
            </div>
          </div>
          <div className="item center">
            <div className="checkbox-container">迟到禁考</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>考试开始</div>
                <div>
                  <Form.Item noStyle name={["beforeRule", "lateMin"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>分钟后，考生将不允许参加考试</div>
              </div>
            </div>
          </div>
          <div className="item center">
            <div className="checkbox-container">提前登录</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>开考前</div>
                <div>
                  <Form.Item noStyle name={["beforeRule", "loginMin"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>分钟，考生可以登录系统，确认信息</div>
              </div>
            </div>
          </div>

          <div className="item">
            <div className="checkbox-container">考试签到</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>规定用户最早可以在考试开始时间前</div>
                <div>
                  <Form.Item noStyle name={["beforeRule", "beforeSignMin"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>分钟签到，避免太早签到扰乱系统。</div>
              </div>
              <Form.Item
                label="签到方式配置"
                name={["beforeRule", "signEnum"]}
                layout={"horizontal"}
              >
                <Radio.Group defaultValue={"PLAN"}>
                  <Space direction="vertical">
                    <Radio value="PLAN">
                      <Space>
                        <div className="label">按计划签到</div>
                        <div className="desc">用户对整个考试计划进行签到。</div>
                      </Space>
                    </Radio>
                    <Radio value="SUBJECT">
                      <Space>
                        <div className="label">按科目签到</div>
                        <div className="desc">用户对每个考试科目进行签到。</div>
                      </Space>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 考中
  const ExamIng = () => {
    return (
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            loading={loading}
            disabled={modify === "2"}
            onClick={() => form.submit()}
          >
            保存
          </Button>
        </div>
        <div className="exam-form-container">
          <div className="item center">
            <div className="checkbox-container">交卷时间</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>总考试时间不低于</div>
                <div>
                  <Form.Item noStyle name="handPaperMin">
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>分钟可交卷</div>
              </div>
            </div>
          </div>
          <div className="item center">
            <div className="checkbox-container">交卷提醒时间</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>
                  <Form.Item noStyle name="handPaperRemindMin">
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>分钟</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 考后
  const ExamAfter = () => {
    return (
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            loading={loading}
            disabled={modify === "2"}
            onClick={() => form.submit()}
          >
            保存
          </Button>
        </div>
        <div className="exam-form-container">
          <div className="item">
            <div className="checkbox-container">查看成绩</div>
            <div className="content">
              <div
                style={{
                  gap: 16,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Form.Item
                  noStyle
                  name="notViewScoreEnum"
                  valuePropName="checked"
                >
                  <Checkbox
                    key={`${dayjs().valueOf()}`}
                    defaultChecked={
                      examRuleConfigDetail.notViewScoreEnum === "TRUE"
                    }
                  >
                    允许考生可在答题结束后查看考试结果。
                  </Checkbox>
                </Form.Item>

                <div className="form-desc2">
                  未勾选时，考生成绩结果不可查询。
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Form.Item
                    noStyle
                    name="mandatoryChecks"
                    valuePropName="checked"
                  >
                    <Checkbox
                      key={`${dayjs().valueOf()}`}
                      defaultChecked={
                        examRuleConfigDetail.mandatoryChecks === "TRUE"
                      }
                    >
                      强收禁查
                    </Checkbox>
                  </Form.Item>
                  <div>强制收卷的考生禁止查看成绩</div>
                </div>
                <div className="form-desc2">
                  若考生被人工强制收卷，系统会禁止其查看成绩，以避免考生获取成绩和报告作他用。
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 作弊
  const Cheat = () => {
    return (
      <div>
        <div
          style={{
            display: "flex",
            marginBottom: 16,
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            loading={loading}
            disabled={modify === "2"}
            onClick={() => form.submit()}
          >
            保存
          </Button>
        </div>
        <div className="exam-form-container">
          <div className="item center">
            <div className="checkbox-container">页面切换</div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>记录考生离开考试页面的次数，每超过</div>
                <div>
                  <Form.Item
                    noStyle
                    name={["examCheatRule", "changePageSeconds"]}
                  >
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>秒计为离开一次，只允许离开</div>
                <div>
                  <Form.Item noStyle name={["examCheatRule", "changePageNum"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      style={{
                        width: 150,
                      }}
                      precision={0}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>次</div>
              </div>
            </div>
          </div>
          <div className="form-desc">
            当离开考试页面次数超过设定次数，系统会终止考试并交卷
          </div>
          <div className="item center">
            <div className="checkbox-container">
              {/*<Checkbox>*/}
              考试中断
              {/*</Checkbox>*/}
            </div>
            <div className="content">
              <div
                style={{
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div>考试中断次数超过</div>
                <div>
                  <Form.Item noStyle name={["examCheatRule", "interruptNum"]}>
                    <InputNumber
                      allowClear
                      min={0}
                      precision={0}
                      style={{
                        width: 150,
                      }}
                      placeholder="请输入"
                    />
                  </Form.Item>
                </div>
                <div>次后，系统自动交卷</div>
              </div>
            </div>
          </div>
          <div className="form-desc">中断时间超过10s即为一次。</div>
          <div className="item center">
            <div className="checkbox-container">
              {/*<Checkbox>*/}
              禁止复制
              {/*</Checkbox>*/}
            </div>
            <div className="content">
              <Form.Item
                noStyle
                name={["examCheatRule", "copyStatusEnum"]}
                valuePropName="checked"
              >
                <Checkbox
                  key={`${dayjs().valueOf()}`}
                  defaultChecked={
                    examRuleConfigDetail.copyStatusEnum === "TRUE"
                  }
                >
                  禁止考生对试卷内容进行复制
                </Checkbox>
              </Form.Item>
            </div>
          </div>
          <div className="form-desc">
            考生在考试过程中以及考试结束后查看解析页面时，均无法复制试卷内容。
          </div>
          <div className="item">
            <div className="checkbox-container">是否开启SDK</div>
            <div className="content">
              <Form.Item
                noStyle
                valuePropName="checked"
                name={["examCheatRule", "sdkStatusEnum"]}
                getValueFromEvent={(checked) => (checked ? "TRUE" : "FALSE")}
                getValueProps={(value) => {
                  return { checked: value === "TRUE" };
                }}
                initialValue={"FALSE"}
              >
                <Switch />
              </Form.Item>
            </div>
          </div>
          {/*<div className="item">*/}
          {/*  <div className="checkbox-container">人脸识别是否开启</div>*/}
          {/*  <div className="content">*/}
          {/*    <div*/}
          {/*      style={{*/}
          {/*        gap: 10,*/}
          {/*        display: "flex",*/}
          {/*        alignItems: "center",*/}
          {/*      }}*/}
          {/*    >*/}
          {/*      <div>*/}
          {/*        <Form.Item*/}
          {/*          noStyle*/}
          {/*          shouldUpdate={(prevValues, curValues) => {*/}
          {/*            return (*/}
          {/*              prevValues?.examCheatRule?.faceEnableEnum !==*/}
          {/*              curValues?.examCheatRule?.faceEnableEnum*/}
          {/*            );*/}
          {/*          }}*/}
          {/*        >*/}
          {/*          {({ getFieldValue }) => {*/}
          {/*            return (*/}
          {/*              <Form.Item*/}
          {/*                noStyle*/}
          {/*                name={["examCheatRule", "faceEnableEnum"]}*/}
          {/*              >*/}
          {/*                <Switch*/}
          {/*                  checked={*/}
          {/*                    getFieldValue([*/}
          {/*                      "examCheatRule",*/}
          {/*                      "faceEnableEnum",*/}
          {/*                    ]) === "TRUE"*/}
          {/*                  }*/}
          {/*                  onChange={(e) => {*/}
          {/*                    form.setFieldValue(*/}
          {/*                      ["examCheatRule", "faceEnableEnum"],*/}
          {/*                      e ? "TRUE" : "FALSE",*/}
          {/*                    );*/}
          {/*                    if(!e){*/}
          {/*                      form.setFieldValue(["examCheatRule", "beforeExamFaceEnum"], 'FALSE')*/}
          {/*                      form.setFieldValue(["examCheatRule", "examFaceEnum"], 'FALSE')*/}
          {/*                      form.setFieldValue(["examCheatRule", "afterExamFaceEnum"], 'FALSE')*/}
          {/*                      form.setFieldValue(["examCheatRule", "examFaceConfig"], {})*/}
          {/*                    }*/}
          {/*                  }}*/}
          {/*                />*/}
          {/*              </Form.Item>*/}
          {/*            );*/}
          {/*          }}*/}
          {/*        </Form.Item>*/}
          {/*      </div>*/}
          {/*    </div>*/}
          {/*  </div>*/}
          {/*</div>*/}
          {/*<div className="form-desc">*/}
          {/*  <Form.Item noStyle shouldUpdate>*/}
          {/*    {(item) => {*/}
          {/*      if (*/}
          {/*        item.getFieldValue(["examCheatRule", "faceEnableEnum"]) ===*/}
          {/*        "TRUE"*/}
          {/*      ) {*/}
          {/*        return (*/}
          {/*          <div*/}
          {/*            style={{*/}
          {/*              display: "flex",*/}
          {/*              flexDirection: "column",*/}
          {/*              gap: "10px",*/}
          {/*            }}*/}
          {/*          >*/}
          {/*            <Form.Item*/}
          {/*              name={["examCheatRule", "beforeExamFaceEnum"]}*/}
          {/*              noStyle*/}
          {/*              initialValue={"TRUE"}*/}
          {/*            >*/}
          {/*              <Checkbox*/}
          {/*                onChange={(e) => {*/}
          {/*                  form.setFieldValue(*/}
          {/*                    ["examCheatRule", "beforeExamFaceEnum"],*/}
          {/*                    e.target.checked ? "TRUE" : "FALSE",*/}
          {/*                  );*/}
          {/*                }}*/}
          {/*                checked={*/}
          {/*                  item.getFieldValue([*/}
          {/*                    "examCheatRule",*/}
          {/*                    "beforeExamFaceEnum",*/}
          {/*                  ]) === "TRUE"*/}
          {/*                }*/}
          {/*              >*/}
          {/*                考前人脸识别*/}
          {/*              </Checkbox>*/}
          {/*            </Form.Item>*/}
          {/*            <Form.Item*/}
          {/*              name={["examCheatRule", "examFaceEnum"]}*/}
          {/*              noStyle*/}
          {/*            >*/}
          {/*              <Checkbox*/}
          {/*                onChange={(e) => {*/}
          {/*                  form.setFieldValue(*/}
          {/*                    ["examCheatRule", "examFaceEnum"],*/}
          {/*                    e.target.checked ? "TRUE" : "FALSE",*/}
          {/*                  );*/}
          {/*                  if (!e.target.checked) {*/}
          {/*                    form.setFieldValue(*/}
          {/*                      [*/}
          {/*                        "examCheatRule",*/}
          {/*                        "examFaceConfig",*/}
          {/*                        "startMinute",*/}
          {/*                      ],*/}
          {/*                      null,*/}
          {/*                    );*/}
          {/*                    form.setFieldValue(*/}
          {/*                      [*/}
          {/*                        "examCheatRule",*/}
          {/*                        "examFaceConfig",*/}
          {/*                        "endMinute",*/}
          {/*                      ],*/}
          {/*                      null,*/}
          {/*                    );*/}
          {/*                    form.setFieldValue(*/}
          {/*                      [*/}
          {/*                        "examCheatRule",*/}
          {/*                        "examFaceConfig",*/}
          {/*                        "examFaceConfigType",*/}
          {/*                      ],*/}
          {/*                      null,*/}
          {/*                    );*/}
          {/*                  }*/}
          {/*                }}*/}
          {/*                checked={*/}
          {/*                  item.getFieldValue([*/}
          {/*                    "examCheatRule",*/}
          {/*                    "examFaceEnum",*/}
          {/*                  ]) === "TRUE"*/}
          {/*                }*/}
          {/*              >*/}
          {/*                考中人脸识别*/}
          {/*              </Checkbox>*/}
          {/*            </Form.Item>*/}
          {/*            <Form.Item*/}
          {/*              noStyle*/}
          {/*              shouldUpdate={(prevValues, curValues) => {*/}
          {/*                return (*/}
          {/*                  prevValues?.examCheatRule?.examFaceEnum !==*/}
          {/*                    curValues?.examCheatRule?.examFaceEnum ||*/}
          {/*                  prevValues?.examCheatRule?.examFaceConfig*/}
          {/*                    ?.examFaceConfigType !==*/}
          {/*                    curValues?.examCheatRule?.examFaceConfig*/}
          {/*                      ?.examFaceConfigType*/}
          {/*                );*/}
          {/*              }}*/}
          {/*            >*/}
          {/*              {(item) => {*/}
          {/*                if (*/}
          {/*                  item.getFieldValue([*/}
          {/*                    "examCheatRule",*/}
          {/*                    "examFaceEnum",*/}
          {/*                  ]) === "TRUE"*/}
          {/*                ) {*/}
          {/*                  return (*/}
          {/*                    <Form.Item*/}
          {/*                      name={[*/}
          {/*                        "examCheatRule",*/}
          {/*                        "examFaceConfig",*/}
          {/*                        "examFaceConfigType",*/}
          {/*                      ]}*/}
          {/*                      rules={[*/}
          {/*                        {*/}
          {/*                          required: true,*/}
          {/*                          message: "请选择考中人脸识别类型",*/}
          {/*                        },*/}
          {/*                      ]}*/}
          {/*                      initialValue={"QUESTION_TIME"}*/}
          {/*                    >*/}
          {/*                      <Radio.Group*/}
          {/*                        style={{*/}
          {/*                          display: "flex",*/}
          {/*                          flexDirection: "column",*/}
          {/*                          gap: "10px",*/}
          {/*                          marginLeft: "16px",*/}
          {/*                        }}*/}
          {/*                        onChange={(e) => {*/}
          {/*                          form.setFieldValue(*/}
          {/*                            ["examCheatRule", "examFaceConfig"],*/}
          {/*                            {*/}
          {/*                              examFaceConfigType: e.target.value,*/}
          {/*                            },*/}
          {/*                          );*/}
          {/*                        }}*/}
          {/*                      >*/}
          {/*                        <Radio value="QUESTION_TIME">*/}
          {/*                          <span style={{ marginRight: "6px" }}>*/}
          {/*                            试卷时间*/}
          {/*                          </span>*/}
          {/*                          <span>*/}
          {/*                            每*/}
          {/*                            <Form.Item*/}
          {/*                              name={[*/}
          {/*                                "examCheatRule",*/}
          {/*                                "examFaceConfig",*/}
          {/*                                "startMinute",*/}
          {/*                              ]}*/}
          {/*                              rules={*/}
          {/*                                item.getFieldValue([*/}
          {/*                                  "examCheatRule",*/}
          {/*                                  "examFaceConfig",*/}
          {/*                                  "examFaceConfigType",*/}
          {/*                                ]) === "QUESTION_TIME"*/}
          {/*                                  ? [*/}
          {/*                                      {*/}
          {/*                                        required: true,*/}
          {/*                                        message: "",*/}
          {/*                                      },*/}
          {/*                                    ]*/}
          {/*                                  : null*/}
          {/*                              }*/}
          {/*                              noStyle*/}
          {/*                            >*/}
          {/*                              <InputNumber min={0} precision={0} />*/}
          {/*                            </Form.Item>*/}
          {/*                            分钟至*/}
          {/*                            <Form.Item*/}
          {/*                              name={[*/}
          {/*                                "examCheatRule",*/}
          {/*                                "examFaceConfig",*/}
          {/*                                "endMinute",*/}
          {/*                              ]}*/}
          {/*                              noStyle*/}
          {/*                              rules={*/}
          {/*                                item.getFieldValue([*/}
          {/*                                  "examCheatRule",*/}
          {/*                                  "examFaceConfig",*/}
          {/*                                  "examFaceConfigType",*/}
          {/*                                ]) === "QUESTION_TIME"*/}
          {/*                                  ? [*/}
          {/*                                      {*/}
          {/*                                        required: true,*/}
          {/*                                        message: "",*/}
          {/*                                      },*/}
          {/*                                    ]*/}
          {/*                                  : null*/}
          {/*                              }*/}
          {/*                            >*/}
          {/*                              <InputNumber min={0} precision={0} />*/}
          {/*                            </Form.Item>*/}
          {/*                            分钟区间随机人脸识别验证*/}
          {/*                          </span>*/}
          {/*                        </Radio>*/}
          {/*                        <Radio value="QUESTION_ITEM">*/}
          {/*                          <span style={{ marginRight: "6px" }}>*/}
          {/*                            试卷题数*/}
          {/*                          </span>*/}
          {/*                          <span>*/}
          {/*                            每*/}
          {/*                            <Form.Item*/}
          {/*                              noStyle*/}
          {/*                              name={[*/}
          {/*                                "examCheatRule",*/}
          {/*                                "examFaceConfig",*/}
          {/*                                "startItem",*/}
          {/*                              ]}*/}
          {/*                              rules={*/}
          {/*                                item.getFieldValue([*/}
          {/*                                  "examCheatRule",*/}
          {/*                                  "examFaceConfig",*/}
          {/*                                  "examFaceConfigType",*/}
          {/*                                ]) === "QUESTION_ITEM"*/}
          {/*                                  ? [*/}
          {/*                                      {*/}
          {/*                                        required: true,*/}
          {/*                                        message: "",*/}
          {/*                                      },*/}
          {/*                                    ]*/}
          {/*                                  : null*/}
          {/*                              }*/}
          {/*                            >*/}
          {/*                              <InputNumber min={0} precision={0} />*/}
          {/*                            </Form.Item>*/}
          {/*                            题至*/}
          {/*                            <Form.Item*/}
          {/*                              noStyle*/}
          {/*                              name={[*/}
          {/*                                "examCheatRule",*/}
          {/*                                "examFaceConfig",*/}
          {/*                                "endItem",*/}
          {/*                              ]}*/}
          {/*                              rules={*/}
          {/*                                item.getFieldValue([*/}
          {/*                                  "examCheatRule",*/}
          {/*                                  "examFaceConfig",*/}
          {/*                                  "examFaceConfigType",*/}
          {/*                                ]) === "QUESTION_ITEM"*/}
          {/*                                  ? [*/}
          {/*                                      {*/}
          {/*                                        required: true,*/}
          {/*                                        message: "",*/}
          {/*                                      },*/}
          {/*                                    ]*/}
          {/*                                  : null*/}
          {/*                              }*/}
          {/*                            >*/}
          {/*                              <InputNumber min={0} precision={0} />*/}
          {/*                            </Form.Item>*/}
          {/*                            题区间随机人脸识别验证*/}
          {/*                          </span>*/}
          {/*                        </Radio>*/}
          {/*                      </Radio.Group>*/}
          {/*                    </Form.Item>*/}
          {/*                  );*/}
          {/*                }*/}
          {/*              }}*/}
          {/*            </Form.Item>*/}
          {/*            <Form.Item*/}
          {/*              name={["examCheatRule", "afterExamFaceEnum"]}*/}
          {/*              noStyle*/}
          {/*              onChange={(e) => {*/}
          {/*                form.setFieldValue(*/}
          {/*                  ["examCheatRule", "afterExamFaceEnum"],*/}
          {/*                  e.target.checked ? "TRUE" : "FALSE",*/}
          {/*                );*/}
          {/*              }}*/}
          {/*            >*/}
          {/*              <Checkbox*/}
          {/*                onChange={(e) => {*/}
          {/*                  form.setFieldValue(*/}
          {/*                    ["examCheatRule", "afterExamFaceEnum"],*/}
          {/*                    e.target.checked ? "TRUE" : "FALSE",*/}
          {/*                  );*/}
          {/*                }}*/}
          {/*                checked={*/}
          {/*                  item.getFieldValue([*/}
          {/*                    "examCheatRule",*/}
          {/*                    "afterExamFaceEnum",*/}
          {/*                  ]) === "TRUE"*/}
          {/*                }*/}
          {/*              >*/}
          {/*                考后人脸识别*/}
          {/*              </Checkbox>*/}
          {/*            </Form.Item>*/}
          {/*          </div>*/}
          {/*        );*/}
          {/*      }*/}
          {/*    }}*/}
          {/*  </Form.Item>*/}
          {/*</div>*/}
        </div>
      </div>
    );
  };

  /**
   * @description 提交事件
   * @param values 提交的值
   */
  const submit = (values) => {
    let params = examRuleConfigDetail;
    const newExamScoreGroupRules = examScoreGroupRules.map((v, index) => ({
      ...v,
      ruleEnum: v.ruleEnum ? v.ruleEnum : "SS",
      examSubjectRules: v.examSubjectRules.map((v2) => {
        const currentSubject =
          props.testRuleLayout.subjectList.find(
            (v3) => v2.subjectCode === v3.subjectCode,
          ) || {};
        if (currentSubject.subjectCode) {
          return {
            ...v2,
            subjectName: currentSubject.subjectName,
          };
        } else {
          return v2;
        }
      }),
    }));
    params = {
      ...params,
      ...values,
      notViewScoreEnum: values.notViewScoreEnum ? "TRUE" : "FALSE",
      mandatoryChecks: values.mandatoryChecks ? "TRUE" : "FALSE",
      beforeRule: {
        ...values.beforeRule,
        examScoreGroupRules: newExamScoreGroupRules,
        examSubjects: subjectList,
      },
    };
    props.setExamRuleConfigAction(params).then((resp) => {
      if (resp.success) {
        context.message.success("操作成功");
        props.history.push("./list");
      }
    });
  };
  return (
    <PageLayout title="考试规则编排">
      <Divider
        style={{
          marginTop: 0,
        }}
      />
      <Form form={form} onFinish={(values) => submit(values)} layout="vertical">
        <div
          style={{
            gap: 40,
            width: "100%",
            display: "flex",
          }}
        >
          <Tabs
            items={[
              {
                key: "beforeRule",
                label: "考前设置",
              },
              {
                key: "center",
                label: "考中设置",
              },
              {
                key: "after",
                label: "考后设置",
              },
              {
                key: "examCheatRule",
                label: "规则设置",
              },
            ]}
            tabPosition="left"
            onTabClick={(key) => setTabKey(key)}
          />
          <div
            style={{
              width: "100%",
              display: tabKey !== "beforeRule" ? "none" : "",
            }}
          >
            <ExamBefore />
          </div>
          <div
            style={{
              width: "100%",
              display: tabKey !== "center" ? "none" : "",
            }}
          >
            <ExamIng />
          </div>
          <div
            style={{
              width: "100%",
              display: tabKey !== "after" ? "none" : "",
            }}
          >
            <ExamAfter />
          </div>
          <div
            style={{
              width: "100%",
              display: tabKey !== "examCheatRule" ? "none" : "",
            }}
          >
            <Cheat />
          </div>
        </div>
      </Form>
      {showSubjectModal && (
        <AddSubjectModal
          close={() => {
            setShowSubjectModal(false);
            setCurrentData(null);
          }}
          currentData={currentData}
          setSubjectList={setSubjectList}
          subjectListState={subjectList}
        />
      )}
    </PageLayout>
  );
};
export default Connect([NS_TEST_RULE_LAYOUT], true)(SetRule);
