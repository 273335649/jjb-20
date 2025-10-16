import React, { useMemo } from "react";

import { tools } from "@cqsjjb/jjb-common-lib";
import { useSetState } from "ahooks";
import { Connect, useModelEffect } from "@cqsjjb/jjb-dva-runtime";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  Flex,
  Form,
  Modal,
  Radio,
  Button,
  Input,
  Select,
  Checkbox,
  message,
  TreeSelect,
} from "antd";

import SelectTags from "~/components/SelectTags";

import { getFieldConfig } from "~/enumerate/tools";
import { NS_EXAM_RES } from "~/enumerate/namespace";
import { createOptions, COURSE_CHANNEL_ENUM } from "~/enumerate/types";

import EditorInput from "./EditorInput";

import {
  QUESTIONS_TYPE_ENUM,
  QUESTIONS_TYPE_OPTIONS,
  QUESTIONS_LEVEL_OPTIONS,
} from "./constant";

const optionsMap = new Map([
  [0, "A"],
  [1, "B"],
  [2, "C"],
  [3, "D"],
  [4, "E"],
  [5, "F"],
  [6, "G"],
  [7, "H"],
  [8, "I"],
  [9, "J"],
]);
function ModalQuestionsEnter({
  detail,
  onOk,
  onCancel,
  dispatch,
  examRes: { confirmLoading },
  addAction,
  editAction,
  detailAction,
  getConfigAction,
}) {
  const [form] = Form.useForm();
  const [state, useState] = useSetState({
    config: {},
    openEditor: false,
    namePath: undefined,
    openSelectTags: false,
  });
  // 是否是修改
  const isModify = React.useMemo(() => !tools.isEmptyObject(detail), [detail]);
  // 资源设置

  React.useEffect(() => {
    if (isModify) {
      detailAction({
        id: detail.id,
      }).then((res) => {
        const data = tools.toObject(res.data);
        const values = {
          questionTypeEnum: data.questionTypeEnum,
          questionStem: data.questionStem,
          options: data.options,
          questionAnswer: data.questionAnswer,
          difficulty: data.difficulty,
          questionAnalysis: data.questionAnalysis,
          categorizeId: data.categorizeId,
          jobTypeId: data.jobTypeId,
          yearValue: data.yearValue,
          regionCode: data.regionCode,
          courseChannelEnum: data.courseChannelEnum,
          lecturerId: data.lecturerId,
          labelIds: data.labelIds,
          labelRows: data.labelRows,
          version: data.version,
          labelNames: data.labelNames?.split(",").map((item) => ({labelName: item})) || [{}],
        };
        form.setFieldsValue(values);
      });
    }
  }, [isModify]);

  // 监听题型变化
  const watchQuestionType = Form.useWatch("questionTypeEnum", form);
  // 监听选项变化
  const previousQuestionTypeRef = React.useRef();

  // 当题型切换为判断题，动态设置 options 为“是/否”；
  // 当题型切回单选/多选，恢复默认 A-D 的空选项。并同时清空 answer。
  React.useEffect(() => {
    if (!watchQuestionType) return;
    const previousType = previousQuestionTypeRef.current;

    // 进入判断题：重置为“是/否”，清空答案
    if (
      watchQuestionType === QUESTIONS_TYPE_ENUM.JUDGE &&
      previousType !== QUESTIONS_TYPE_ENUM.JUDGE
    ) {
      form.setFieldsValue({
        options: [
          {
            optionName: "是",
            optionNum: tools.TRUE_ENUM,
          },
          {
            optionName: "否",
            optionNum: tools.FALSE_ENUM,
          },
        ],
        answer: undefined,
      });
    }

    // 离开判断题：恢复默认 A-D，清空答案
    if (
      watchQuestionType !== QUESTIONS_TYPE_ENUM.JUDGE &&
      previousType === QUESTIONS_TYPE_ENUM.JUDGE
    ) {
      form.setFieldsValue({
        options: [
          {
            optionName: undefined,
            optionNum: "A",
          },
          {
            optionName: undefined,
            optionNum: "B",
          },
          {
            optionName: undefined,
            optionNum: "C",
          },
          {
            optionName: undefined,
            optionNum: "D",
          },
        ],
        answer: undefined,
      });
    }

    // 单选 <-> 多选 之间切换：不清空，做最小转换
    const isPrevSelect = [
      QUESTIONS_TYPE_ENUM.SINGLE_CHOICE,
      QUESTIONS_TYPE_ENUM.MULTIPLE_CHOICE,
    ].includes(previousType);
    // 进入单选/多选：重置为 A-D，清空答案
    const isCurrSelect = [
      QUESTIONS_TYPE_ENUM.SINGLE_CHOICE,
      QUESTIONS_TYPE_ENUM.MULTIPLE_CHOICE,
    ].includes(watchQuestionType);
    // 单选 <-> 多选 之间切换：不清空，做最小转换
    if (isPrevSelect && isCurrSelect) {
      // 获取当前答案
      const currentAnswer = form.getFieldValue("answer");
      // 获取选项
      const options = tools.toArray(form.getFieldValue("options"));
      // 进入多选：如果当前答案是单选，则转换为多选
      if (watchQuestionType === QUESTIONS_TYPE_ENUM.MULTIPLE_CHOICE) {
        // 如果当前答案是单选，则转换为多选
        if (currentAnswer !== undefined && currentAnswer !== null) {
          // 如果当前答案是单选，则转换为多选
          const exists = options.find(
            (opt) => opt?.optionNum === currentAnswer,
          );
          if (exists) {
            form.setFieldsValue({
              // 如果当前答案是单选，则转换为多选
              answer: Array.isArray(currentAnswer)
                ? currentAnswer
                : [currentAnswer],
            });
          }
        }
      }
      // 进入单选：如果当前答案是多选，则转换为单选
      if (watchQuestionType === QUESTIONS_TYPE_ENUM.SINGLE_CHOICE) {
        // 如果当前答案是多选，则转换为单选
        if (Array.isArray(currentAnswer)) {
          form.setFieldsValue({
            answer: currentAnswer.length > 0 ? currentAnswer[0] : undefined,
          });
        }
      }
    }

    // 更新 previousQuestionTypeRef
    previousQuestionTypeRef.current = watchQuestionType;
  }, [watchQuestionType, form]);
  // 提交
  const onFinish = (values) => {
    (isModify ? editAction : addAction)({
      ...values,
      id: detail?.id,
      labelNames: values.labelNames?.length?values.labelNames.map(item=>item.labelName).join(","):undefined,
    }).then((res) => {
      if (res.success) {
        message.success(isModify ? "保存成功" : "录入成功");
        onOk();
      }
    });
  };

  const options = Form.useWatch("options", form);

  React.useEffect(() => {
    if (!options?.length) {
      return;
    }
    form.setFieldsValue({
      options: options.map((item, index) => ({
        ...item,
        optionNum: optionsMap.get(index),
      })),
    });
  }, [options]);

  return (
    <Modal
      open
      centered
      destroyOnHidden
      title="理论题"
      width={1000}
      styles={{
        body: {
          maxHeight: "calc(100vh - 300px)",
          overflow: "auto",
        },
      }}
      maskClosable={false}
      confirmLoading={confirmLoading}
      onOk={() => {
        form.submit();
      }}
      onCancel={() => {
        onCancel();
      }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          questionTypeEnum: QUESTIONS_TYPE_ENUM.SINGLE_CHOICE,
        }}
        onFinish={onFinish}
      >
        <Form.Item name={"version"} noStyle />
        <Flex gap={16}>
          <Flex vertical flex={1}>
            <Form.Item
              name="questionTypeEnum"
              style={{
                marginBottom: 16,
              }}
            >
              <Radio.Group
                options={QUESTIONS_TYPE_OPTIONS}
                optionType="button"
                buttonStyle="solid"
              />
            </Form.Item>
            <Form.Item
              name="questionStem"
              label="题目"
              rules={[
                {
                  required: true,
                  message: "请输入题目",
                },
              ]}
            >
              <Input
                allowClear
                placeholder="请输入题目"
                onFocus={() => {
                  useState({
                    openEditor: true,
                    namePath: ["questionStem"],
                  });
                }}
              />
            </Form.Item>
            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue }) => {
                const questionTypeEnum = getFieldValue("questionTypeEnum");
                return (
                  <Form.List
                    name="options"
                    initialValue={[
                      {
                        optionName: undefined,
                        optionNum: "A",
                      },
                      {
                        optionName: undefined,
                        optionNum: "B",
                      },
                      {
                        optionName: undefined,
                        optionNum: "C",
                      },
                      {
                        optionName: undefined,
                        optionNum: "D",
                      },
                    ]}
                  >
                    {(fields, { add, remove }) => (
                      <Form.Item
                        required
                        label={
                          <Flex align="center" justify="space-between">
                            <span>选项</span>
                            {/* 单选、多选 */}
                            {questionTypeEnum !== QUESTIONS_TYPE_ENUM.JUDGE && (
                              <Button
                                type="link"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  // 如果选项数量大于等于选项数量上限，则提示
                                  if (fields.length >= optionsMap.size) {
                                    message.error(
                                      `最多添加${optionsMap.size}个选项`,
                                    );
                                    return;
                                  }
                                  add({
                                    optionName: undefined,
                                    optionNum: optionsMap.get(fields.length),
                                  }); // 添加选项
                                }}
                              >
                                添加选项
                              </Button>
                            )}
                          </Flex>
                        }
                      >
                        {/* 选项列表 */}
                        {fields.map((field, index) => (
                          <Flex
                            key={field.key}
                            style={{
                              marginBottom:
                                index === fields.length - 1 ? 0 : 16,
                            }}
                          >
                            <Form.Item
                              hidden
                              name={[field.name, "optionNum"]}
                            />
                            <Form.Item
                              style={{
                                marginBottom: 0,
                              }}
                            >
                              <Flex gap={8} align="center">
                                <Button
                                  size="small"
                                  style={{
                                    width: 24,
                                  }}
                                >
                                  {optionsMap.get(field.name)}
                                </Button>
                                <Form.Item
                                  name={[field.name, "optionName"]}
                                  rules={[
                                    {
                                      required: true,
                                      message: "请输入选项",
                                    },
                                  ]}
                                  style={{
                                    marginBottom: 0,
                                  }}
                                >
                                  <Input
                                    placeholder="请输入选项"
                                    onFocus={() => {
                                      useState({
                                        openEditor: true,
                                        namePath: [
                                          "options",
                                          field.name,
                                          "optionName",
                                        ],
                                      });
                                    }}
                                  />
                                </Form.Item>
                                <Button
                                  type="link"
                                  icon={<DeleteOutlined />}
                                  onClick={() => {
                                    if (fields.length === 2) {
                                      message.error("至少保留2个选项");
                                      return;
                                    }
                                    remove(field.name);
                                  }}
                                />
                              </Flex>
                            </Form.Item>
                          </Flex>
                        ))}
                      </Form.Item>
                    )}
                  </Form.List>
                );
              }}
            </Form.Item>
            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue }) => {
                // 获取选项
                const options = tools.toArray(getFieldValue("options"));
                // 获取题目类型
                const questionTypeEnum = getFieldValue("questionTypeEnum");
                return (
                  <React.Fragment>
                    {/* 单选、判断题 */}
                    {[
                      QUESTIONS_TYPE_ENUM.SINGLE_CHOICE,
                      QUESTIONS_TYPE_ENUM.JUDGE,
                    ].includes(questionTypeEnum) && (
                      <Form.Item
                        name="questionAnswer"
                        label="答案"
                        rules={[
                          {
                            required: true,
                            message: "请选择答案",
                          },
                        ]}
                      >
                        <Radio.Group
                          options={options.map((item) => ({
                            // 单选、判断题：选项 optionName 为 是/否 或 A-D
                            label: item.optionNum,
                            value: item.optionNum,
                          }))}
                        />
                      </Form.Item>
                    )}
                    {/* 多选 */}
                    {questionTypeEnum ===
                      QUESTIONS_TYPE_ENUM.MULTIPLE_CHOICE && (
                      <Form.Item
                        name="questionAnswer"
                        label="答案"
                        rules={[
                          {
                            required: true,
                            message: "请选择答案",
                          },
                        ]}
                        getValueProps={(value) => {
                          return {
                            value: value ? value.split(",") : [],
                          };
                        }}
                        getValueFromEvent={(value) => {
                          return value ? value.join(",") : undefined;
                        }}
                      >
                        <Checkbox.Group
                          options={options.map((item) => ({
                            // 多选：选项 optionName 为 A-D
                            label: item.optionNum,
                            value: item.optionNum,
                          }))}
                        />
                      </Form.Item>
                    )}
                  </React.Fragment>
                );
              }}
            </Form.Item>
            <Form.Item
              name="difficulty"
              label="难度"
              rules={[
                {
                  required: true,
                  message: "请选择难度",
                },
              ]}
            >
              <Select
                allowClear
                options={QUESTIONS_LEVEL_OPTIONS}
                placeholder="请选择难度"
              />
            </Form.Item>
            <Form.Item
              name="questionAnalysis"
              label="解析"
              rules={[
                {
                  required: true,
                  message: "请输入解析",
                },
              ]}
            >
              <Input.TextArea
                allowClear
                placeholder="请输入解析"
                onFocus={() => {
                  useState({
                    openEditor: true,
                    namePath: ["questionAnalysis"],
                  });
                }}
              />
            </Form.Item>
            <Form.List name="labelNames" initialValue={ [{}]}>
              {(fields, { add, remove }) => {
                return (
                  <Form.Item label="标签">
                    {fields.map((item) => {
                      return (
                        <Flex style={{ marginBottom: 8 }}>
                          <Form.Item
                            placeholder="请输入标签"
                            noStyle
                            name={[item.name, "labelName"]}
                            rules={[
                              {
                                required: true,
                                message: "请输入标签",
                              },
                            ]}
                          >
                            <Input
                              style={{
                                width: "247px"
                              }}
                              allowClear
                              placeholder="请输入标签"
                            />
                          </Form.Item>
                          {Number(item.name) === 0 ? (
                            <Button
                              type="link"
                              icon={<PlusOutlined />}
                              onClick={() => {
                                add();
                              }}
                            />
                          ) : (
                            <Button
                              type="link"
                              icon={<DeleteOutlined />}
                              onClick={() => {
                                remove(item.name);
                              }}
                            />
                          )}
                        </Flex>
                      );
                    })}
                  </Form.Item>
                );
              }}
            </Form.List>
          </Flex>
        </Flex>
      </Form>
      {state.openEditor && (
        <EditorInput
          form={form}
          namePath={state.namePath}
          onCancel={() => {
            useState({
              openEditor: false,
              namePath: undefined,
            });
          }}
        />
      )}
    </Modal>
  );
}
export default Connect([NS_EXAM_RES], true)(ModalQuestionsEnter);
