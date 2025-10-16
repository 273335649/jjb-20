import React from "react";
import dayjs from "dayjs";

import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { Checkbox, Form, InputNumber, Modal, Radio, Select } from "antd";

import { InjectContext } from "~/enumerate/context";
import { NS_TEST_RULE_LAYOUT, NS_GLOBAL } from "~/enumerate/namespace";

const initData = {
  id: 0,
  paperId: 0,
  paperName: "",
  scoreRatio: 0,
  subjectCode: "",
  subjectName: "",
  examDuration: 0,
};
const AddSubjectModal = (props) => {
  const context = React.useContext(InjectContext);
  const { subjectList } = props.testRuleLayout;
  const { close, currentData, setSubjectList, subjectListState } = props;
  const { allListPaper } = props.global;
  const [form] = Form.useForm();
  React.useEffect(() => {
    props.getSubjectsListAction();
    props.getGlobalPaperTreeAction();
  }, []);
  React.useEffect(() => {
    if (currentData) {
      form.setFieldsValue(currentData);
    }
  }, [currentData]);
  const handleScoreRatio = (scoreRatio) => {
    let num = 0;
    subjectListState.forEach((v) => {
      if (v.id === currentData?.id) {
        num += scoreRatio;
      } else {
        num += v.scoreRatio;
      }
    });
    if (currentData) {
      return num;
    } else {
      return scoreRatio + num;
    }
  };
  const handleSubject = (subjectCode) => {
    let flag = false;
    subjectListState.forEach((v) => {
      if (v.subjectCode === subjectCode) {
        flag = true;
      }
    });
    return flag;
  };
  const submit = (values) => {
    if (handleScoreRatio(values.scoreRatio) > 100) {
      // 处理权重不能超过100
      return context.message.error("分值权重总和不能超过100");
    }
    if (!currentData && handleSubject(values.subjectCode)) {
      // 处理科目不能重复添加
      return context.message.error("科目已存在");
    }
    if (currentData) {
      setSubjectList((list) =>
        list.map((v) => {
          if (v.id === currentData.id) {
            return {
              ...v,
              paperTypeEnum: allListPaper.find((v) => v.id === values.paperId)
                ?.paperTypeEnum,
              paperName: allListPaper.find((v) => v.id === values.paperId)
                ?.paperName,
              subjectName: subjectList.find(
                (v) => v.subjectCode === values.subjectCode,
              )?.subjectName,
              ...values,
            };
          } else {
            return v;
          }
        }),
      );
    } else {
      setSubjectList((list) => [
        ...list,
        {
          ...initData,
          ...values,
          paperTypeEnum: allListPaper.find((v) => v.id === values.paperId)
            ?.paperTypeEnum,
          paperName: allListPaper.find((v) => v.id === values.paperId)
            ?.paperName,
          subjectName: subjectList.find(
            (v) => v.subjectCode === values.subjectCode,
          )?.subjectName,
          id: dayjs().valueOf(), // 前端添加一个虚拟id
        },
      ]);
    }
    close();
  };
  return (
    <Modal
      open
      title={currentData ? "编辑科目" : "新增科目"}
      zIndex={999}
      maskClosable={false}
      onOk={() => form.submit()}
      onCancel={() => close()}
    >
      <Form
        form={form}
        layout="vertical"
        labelAlign="right"
        onFinish={(values) => submit(values)}
      >
        <Form.Item
          name="subjectCode"
          label="选择科目"
          rules={[
            {
              required: true,
              message: "请选择科目",
            },
          ]}
        >
          <Select placeholder="请选择">
            {subjectList.map((v) => (
              <Select.Option key={v.subjectCode} value={v.subjectCode}>
                {v.subjectName}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="paperId"
          label="试卷"
          rules={[
            {
              required: true,
              message: "请选择试卷",
            },
          ]}
        >
          <Select placeholder="请选择">
            {allListPaper.map((v) => (
              <Select.Option key={v.id} value={v.id}>
                {v.paperName}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <div
          style={{
            gap: 10,
            display: "flex",
          }}
        >
          <Form.Item
            name="examDurationType"
            label="考试时长"
            style={{
              flex: 1,
            }}
            rules={[
              {
                required: true,
                message: "请输入考试时长",
              },
            ]}
            labelCol={{
              span: 6,
            }}
          >
            <Radio.Group
              onChange={(e) => {
                if(e.target.value!=='CUSTOM'){
                  form.setFieldValue('examDuration', null);
                }
              }}
              options={[
                {
                  label: (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Form.Item
                        noStyle
                        shouldUpdate={true}
                      >
                        {({ getFieldValue }) => {
                          return (
                            <Form.Item
                              noStyle
                              rules={
                                getFieldValue("examDurationType" )=== "CUSTOM"
                                  ? [
                                      {
                                        required: true,
                                        message: "",
                                      },
                                    ]
                                  : []
                              }
                              name={"examDuration"}
                            >
                              <InputNumber
                                min={0}
                                style={{
                                  width: "100%",
                                }}
                                precision={0}
                                placeholder="请输入"
                              />
                            </Form.Item>
                          );
                        }}
                      </Form.Item>
                      (分钟)
                    </div>
                  ),
                  value: "CUSTOM",
                },
                {
                  label: "无期限",
                  value: "NO_DEADLINE",
                },
                {
                  label: "读取试卷时长",
                  value: "READ_QUESTION_DURATION",
                },
              ]}
            />
          </Form.Item>
        </div>
        <Form.Item name="scoreRatio" label="分值权重">
          <InputNumber
            min={0}
            max={100}
            style={{
              width: "100%",
            }}
            precision={0}
            addonAfter="%"
            placeholder="请输入"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default Connect([NS_TEST_RULE_LAYOUT, NS_GLOBAL], true)(AddSubjectModal);
