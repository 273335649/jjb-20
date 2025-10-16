import React from "react";
import dayjs from "dayjs";
import Editor from "jjb-react-admin-component-new/Editor";
import PageLayout from "jjb-react-admin-component-new/PageLayout";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from "@cqsjjb/jjb-dva-runtime";
import {
  DeleteOutlined,
  EditOutlined,
  PlusCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  InputNumber,
  message,
  Select,
  TreeSelect,
  Modal,
} from "antd";

import { NS_EXAM_RES } from "~/enumerate/namespace";
import { treeDisabledParentNode } from "~/enumerate/tools";

import QuestionItem from "./components/QuestionItem";
import ModalAnswerCard from "./components/ModalAnswerCard";
import "./index.less";

const initOption = [
  {
    key: `${dayjs().valueOf()}`,
    optionItem: undefined,
    buckleEnum: "FALSE",
    totalScore: undefined,
    options: [
      {
        key: `${dayjs().valueOf()}`,
        optionContent: undefined,
        optionRaction: undefined,
        optionScoreContent: undefined,
        optionScore: 0,
      },
    ],
  },
];

// 添加实操试题页面
const AddOperation = (props) => {
  const questionDescriptionEditor = React.useRef();
  const { record, loadData } = props;
  const { labelTree, questionDetail, confirmLoading } = props.examRes;

  const [form] = Form.useForm();
  const [optionList, setOptionList] = React.useState(initOption);
  const [open, setOpen] = React.useState(false);
  const [detail, setDetail] = React.useState({});
  const [isModify, setIsModify] = React.useState(false);
  const [fieldName, setFieldName] = React.useState(undefined);

  React.useEffect(() => {
    if (record) {
      props["getQuestionDetailAction"]({ id: record.id }).then((resp) => {
        if (resp.success) {
          setOptionList(
            resp.data?.optionsList?.map((v, index) => ({
              ...v,
              key: `${dayjs().valueOf() + index}`,
              options: v.options.map((v2) => ({
                ...v2,
                key: v2.id,
              })),
            })),
          );
          form.setFieldsValue({
            ...resp.data,
            labelIds: resp.data?.labelIds
              ? resp.data.labelIds.split(",")
              : undefined,
          });
          window.$$resAnswerSheets = resp.data?.answerSheets || [];
          updateAnswerItems();
          questionDescriptionEditor.current?.setHTML(
            resp.data?.questionDescription,
          );
        }
      });
    } else {
      updateAnswerItems();
    }
  }, []);

  const updateAnswerItems = () => {
    return props.findQuestionsAnswerListAction().then((res) => {
      if (res.success) {
        form.setFieldsValue({
          answerSheets: res.data.map((i) => {
            const item =
              window.$$resAnswerSheets?.find?.((k) => k.id === i.id) || {};
            i.chooseEnum = item.chooseEnum || "FALSE";
            return i;
          }),
        });
      }
    });
  };

  const addOption = () => {
    setOptionList((list) => [
      ...list,
      {
        key: `${dayjs().valueOf()}`,
        optionItem: undefined,
        totalScore: undefined,
        options: [
          {
            key: `${dayjs().valueOf()}`,
            optionContent: undefined,
            optionRaction: undefined,
            optionScoreContent: undefined,
            optionScore: 0,
          },
        ],
      },
    ]);
  };
  const deleteOptionByKey = (key) => {
    setOptionList((list) => list.filter((v) => v.key !== key));
  };
  const submit = (values) => {
    const newOptionList = [];
    optionList.forEach((v) => {
      for (let key in values) {
        const newOptions = [];
        if (key === v.key) {
          v.options.forEach((ov) => {
            for (let oKey in values[key]) {
              if (oKey === ov.key) {
                newOptions.push(values[key][oKey]);
              }
            }
          });
          newOptionList.push({
            optionItem: values[key].optionItem,
            totalScore: values[key].totalScore,
            buckleEnum: values[key].buckleEnum,
            options: newOptions,
          });
        }
      }
    });
    values.answerSheets = values?.answerSheets?.filter((i) =>
      tools.isTrueEnum(i.chooseEnum),
    );
    const params = {
      id: record?.id,
      ...values,
      bizTypeEnum: "PUBLIC",
      optionsList: newOptionList,
      version: questionDetail.version,
      labelIds: values.labelIds?.join(","),
      questionTypeEnum: "PRACTICAL_OPERATION",
    };
    const actionStr = record ? "editAction" : "addAction";
    props[actionStr](params).then((resp) => {
      if (resp.success) {
        message.success(`${record ? "編輯" : "添加"}成功`);
        props.onCancel()
        loadData()
      }
    });
  };

  return (
    <Modal
      open
      centered
      destroyOnHidden
      title="实操题"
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
        props.onCancel();
      }}
    >
      <Form
        form={form}
        labelCol={{
          style: {
            width: 75,
          },
        }}
        onFinish={submit}
      >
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
          <Input.TextArea allowClear rows={3} placeholder="请输入题目" />
        </Form.Item>
        <Form.Item
          name="questionDescription"
          label="说明"
          rules={[
            {
              required: true,
              message: "请输入说明",
            },
          ]}
        >
          <Editor
            ref={questionDescriptionEditor}
            zIndex={1}
            height={200}
            uploadUrl={`${window.process.env.app.API_HOST}/attachment/files/upload-speed-simple`}
            placeholder="请输入说明"
            uploadHeaders={{
              token: window.sessionStorage.getItem("token"),
            }}
            uploadFileName="file"
            uploadFileSize={10240 * 1024}
            uploadCustomRequest={(e) => Promise.resolve(e.data.fileUrl)}
          />
        </Form.Item>
        <Form.Item
          name="examQueTime"
          label="试题时间"
          rules={[
            {
              pattern: /^[1-9]\d*$/,
              message: "请输入正确的试题时间",
            },
          ]}
        >
          <Input
            allowClear
            style={{
              width: 200,
            }}
            suffix="分钟"
            placeholder="请输入试题时间"
          />
        </Form.Item>
        <Form.Item
          name="queTotalScore"
          label="试题总分"
          rules={[
            {
              required: true,
              message: "请输入试题总分",
            },
          ]}
        >
          <InputNumber
            disabled
            min={0}
            style={{
              width: 200,
            }}
            suffix="分"
            placeholder="请输入试题总分"
          />
        </Form.Item>
        <Form.Item required label="内容">
          {optionList.map((v, index) => (
            <QuestionItem
              key={v.key}
              item={v}
              form={form}
              index={index}
              optionList={optionList}
              setOptionList={setOptionList}
              deleteOptionByKey={(key) => deleteOptionByKey(key)}
            />
          ))}
          <div className="add-option-icon-btn" onClick={() => addOption()}>
            <PlusOutlined />
            新增试题
          </div>
        </Form.Item>
        <Form.Item name="difficulty" label="难度">
          <Select allowClear placeholder="请选择">
            <Select.Option value="easy">简单</Select.Option>
            <Select.Option value="middle">中等</Select.Option>
            <Select.Option value="hard">困难</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="附件">
          <Form.List
            name="answerSheets"
            // rules={[
            //   {
            //     validator: (_, value) => {
            //       if (!value || value.length < 1) {
            //         return Promise.reject('至少需要一条附件数据');
            //       } else {
            //         return Promise.resolve();
            //       }
            //     }
            //   }
            // ]}
          >
            {(fields, operation, { errors }) => {
              return (
                <React.Fragment>
                  {fields.map((field) => (
                    <div
                      key={field.key}
                      style={{
                        marginBottom: 10,
                      }}
                    >
                      <Form.Item hidden name={[field.name, "template"]} />
                      <Form.Item hidden name={[field.name, "sort"]} />
                      <Form.Item hidden name={[field.name, "name"]} />
                      <Form.Item hidden name={[field.name, "id"]} />
                      <Form.Item noStyle shouldUpdate>
                        {(form) => {
                          return (
                            <Flex
                              align="center"
                              style={{
                                width: 400,
                                border: "1px solid #eee",
                                padding: 16,
                                borderRadius: 4,
                              }}
                            >
                              <Flex flex={1}>
                                <Form.Item
                                  noStyle
                                  name={[field.name, "chooseEnum"]}
                                  valuePropName="checked"
                                  getValueProps={(value) => ({
                                    checked: tools.isTrueEnum(value),
                                  })}
                                  getValueFromEvent={(e) =>
                                    tools.toBoolEnum(e.target.checked)
                                  }
                                >
                                  <Checkbox>
                                    {form.getFieldValue([
                                      "answerSheets",
                                      field.name,
                                      "name",
                                    ])}
                                  </Checkbox>
                                </Form.Item>
                              </Flex>
                              <Flex gap={12} align="center">
                                <EditOutlined
                                  onClick={() => {
                                    setOpen(true);
                                    setDetail(
                                      form.getFieldValue([
                                        "answerSheets",
                                        field.name,
                                      ]),
                                    );
                                    setIsModify(true);
                                    setFieldName(field.name);
                                  }}
                                />
                                <DeleteOutlined
                                  onClick={async () => {
                                    const { id } = form.getFieldValue([
                                      "answerSheets",
                                      field.name,
                                    ]);
                                    await props.removeQuestionsAnswerAction({
                                      id,
                                    });
                                    await updateAnswerItems();
                                  }}
                                />
                              </Flex>
                            </Flex>
                          );
                        }}
                      </Form.Item>
                    </div>
                  ))}
                  <Button
                    icon={<PlusOutlined />}
                    style={{
                      width: 400,
                    }}
                    onClick={() => {
                      setOpen(true);
                      setIsModify(false);
                      setDetail({});
                    }}
                  />
                  <Form.ErrorList errors={errors} />
                </React.Fragment>
              );
            }}
          </Form.List>
        </Form.Item>
      </Form>
      {open && (
        <ModalAnswerCard
          detail={detail}
          isModify={isModify}
          onOk={() => {
            updateAnswerItems();
            // // 变量
            // let newAnswerSheets;
            // // 获取表单数据
            // const value = form.getFieldValue('answerSheets');
            // // 处理表单数据
            // const answerSheets = (Array.isArray(value)
            //   ? value
            //   : [].concat(value)).filter(i => i);
            //
            // // 是否是编辑
            // if (isModify) {
            //   // 合并替换数据
            //   newAnswerSheets = answerSheets.map((item, index) => {
            //     if (index === fieldName) {
            //       // 替换
            //       return values;
            //     }
            //     return item;
            //   });
            // } else {
            //   // 推入新数据
            //   newAnswerSheets = answerSheets.concat(values);
            // }
            //
            // form.setFieldsValue({
            //   answerSheets: newAnswerSheets.sort((a, b) => a.sort - b.sort)
            // });

            setOpen(false);
            setDetail({});
            setIsModify(false);
            setFieldName(undefined);
          }}
          onCancel={() => {
            setOpen(false);
            setDetail({});
            setIsModify(false);
            setFieldName(undefined);
          }}
        />
      )}
    </Modal>
  );
};
export default Connect([NS_EXAM_RES], true)(AddOperation);
