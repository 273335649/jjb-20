import React from 'react';
import dayjs from "dayjs";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from "@cqsjjb/jjb-dva-runtime";
import {
	Modal,
	Form,
	Alert,
	Select,
	Radio,
	InputNumber,
	TreeSelect,
	Spin,
	Space, Input
} from 'antd';

import { InjectContext } from "~/enumerate/context";
import { NS_QUESTION_MANAGE } from "~/enumerate/namespace";
import { debounce } from 'ahooks/es/utils/lodash-polyfill';

// 随机出题弹窗
const RandomQuestionModal = (props) => {
  const context = React.useContext(InjectContext);
  const {
    close,
    currentData,
    jsonChange,
    randomModal,
    setBigQuestionList,
    handleSmallQuestion,
    randomSmallQuestionInit,
  } = props;
  const { loading, listLabel, listCategory, questionNumList } =
    props.questionManage;
  const testType = tools.routerParamQuery().testType;
	const [form]=Form.useForm();
  const [state, setState] = React.useState({
    eachScore: 0,
    // 每题分数
    labelIds: undefined,
    // 标签
    extractionEasyNum: 0,
    // 简单题
    extractionHardNum: 0,
    // 难题
    extractionTotalNum: 0,
    // 共多少题
    extractionMiddleNum: 0,
    // 中等题
    bizTypeEnum: undefined,
    // 题库类型
    questionTypeEnum: undefined,
    // 题型
    sourceCategoryId: undefined,
    // 题库id
    difficultyCondition: "FALSE", // 抽题难度
  });
  const [diff, setDiff] = React.useState(""); // 实操随机题 难度选择

  const handleTotalNum = (list) => {
    let num = 0;
    if (list.length) {
      list.forEach((v) => {
        num += parseInt(v.num || 0);
      });
    }
    return num;
  };
  const getQuestionNum = (params, defaultData) => {
    props
      .getQuestionSummaryInfoAction({
        ...params,
        paperTypeEnum: tools.routerParamQuery().testType,
      })
      .then((resp) => {
        if (resp.success) {
          params.extractionTotalNum = defaultData?.extractionTotalNum
            ? defaultData.extractionTotalNum
            : defaultData?.extractionTotalNum === 0
              ? 0
              : handleTotalNum(resp.data);
          params.extractionEasyNum = defaultData?.extractionEasyNum
            ? defaultData.extractionEasyNum
            : defaultData?.extractionEasyNum === 0
              ? 0
              : parseInt(
                  resp.data?.find((v) => v.difficulty === "easy")?.num || 0,
                );
          params.extractionMiddleNum = defaultData?.extractionMiddleNum
            ? defaultData.extractionMiddleNum
            : defaultData?.extractionMiddleNum === 0
              ? 0
              : parseInt(
                  resp.data?.find((v) => v.difficulty === "middle")?.num || 0,
                );
          params.extractionHardNum = defaultData?.extractionHardNum
            ? defaultData.extractionHardNum
            : defaultData?.extractionHardNum === 0
              ? 0
              : parseInt(
                  resp.data?.find((v) => v.difficulty === "hard")?.num || 0,
                );
          setState((obj) => {
            const newObj = {
              ...obj,
              ...params,
              difficultyCondition: params.difficultyCondition
                ? params.difficultyCondition
                : "FALSE",
            };
            newObj.totalScore = handleTotalNum(resp.data) * newObj.eachScore;
            return {
              ...obj,
              ...params,
              difficultyCondition: params.difficultyCondition
                ? params.difficultyCondition
                : "FALSE",
            };
          });
        }
      });
  };
  const handleChange = debounce((key, value) => {
    if (
      key === "sourceCategoryId" ||
      key === "questionTypeEnum" ||
      key === "bizTypeEnum" ||
      key === "labelName"
    ) {
      const params = {
        sourceCategoryId: state.sourceCategoryId,
        // 题库id
        questionTypeEnum: state.questionTypeEnum,
        // 题型
        bizTypeEnum: state.bizTypeEnum,
      };
      params[key] = value;
      if (key === "bizTypeEnum") {
        params.sourceCategoryId = undefined;
        //props.getListCategoryAction(params);
      }
      getQuestionNum(params);
    } else {
      setState((obj) => {
        obj[key] = value;
        if (key === "eachScore") {
          obj.totalScore = obj.extractionTotalNum * value;
        } else {
          obj.totalScore = obj.extractionTotalNum * obj.eachScore;
        }
        return {
          ...obj,
        };
      });
    }
  }, 500)

  React.useEffect(() => {
    if (currentData) {
      const params = {
        difficultyCondition: currentData.difficultyCondition,
        // 是否有要求
        bizTypeEnum: currentData.bizTypeEnum,
        questionTypeEnum: currentData.questionTypeEnum,
        // 题型
        labelIds: currentData.labelIds,
        // 标签
        eachScore: currentData.eachScore,
      };
      //props.getLabelListAction();
      params.sourceCategoryId = currentData.sourceCategoryId;
      if (currentData.bizTypeEnum) {
        props.getListCategoryAction({
          bizTypeEnum: currentData.bizTypeEnum,
        });
      }
      if (currentData.difficultyCondition === "TRUE") {
        const qObj = {
          easy: "extractionEasyNum",
          middle: "extractionMiddleNum",
          hard: "extractionHardNum",
        };
        for (let key in qObj) {
          if (currentData[qObj[key]] === 1) {
            setDiff(key);
          }
        }
      }
      form.setFieldValue('labelName', currentData.labelName);
      setState((obj) => {
        getQuestionNum(params, currentData);
        return {
          ...obj,
          ...params,
        };
      });
    }
  }, [currentData]);
  const submit = () => {
    if (randomModal === "small") {
      // 编辑
      const totalNum =
        state.difficultyCondition === "TRUE"
          ? state.extractionEasyNum +
            state.extractionHardNum +
            state.extractionMiddleNum
          : state.extractionTotalNum;
      const totalScore = totalNum * state.eachScore;
      if (testType === "THEORY") {
        handleSmallQuestion("edit", currentData.pid, currentData.id, {
          ...currentData,
          ...state,
          totalScore: totalScore,
          extractionTotalNum: totalNum,
          labelName: form.getFieldValue('labelName'),
        });
      } else {
        const editData = {
          ...currentData,
          ...state,
          totalScore: totalScore,
          extractionTotalNum: totalNum,
        };
        const qObj = {
          easy: "extractionEasyNum",
          middle: "extractionMiddleNum",
          hard: "extractionHardNum",
        };
        for (let key in qObj) {
          if (key === diff) {
            // 选择了什么难度的题 就给什么难度的题设置一个题目数为 1
            editData[qObj[key]] = 1;
          } else {
            editData[qObj[key]] = 0;
          }
        }
        handleSmallQuestion("edit", currentData.pid, currentData.id, {
          ...editData,
        });
      }
      close();
    }
    if (randomModal === "none" && testType === "THEORY") {
      // 新增 理论随机
      const totalNum =
        state.difficultyCondition === "TRUE"
          ? state.extractionEasyNum +
            state.extractionHardNum +
            state.extractionMiddleNum
          : state.extractionTotalNum;
      const totalScore = totalNum * state.eachScore;
      handleSmallQuestion("add", currentData.pid, "", {
        ...currentData,
        ...state,
        totalScore: totalScore,
        id: `${dayjs().valueOf()}`,
        extractionTotalNum: totalNum,
				labelName: form.getFieldValue('labelName'),
      });
      close();
    }
    if (randomModal === "none" && testType === "OPERATION") {
      // 新增 实操随机
      const randomRuleJson = {
        ...randomSmallQuestionInit,
        ...state,
        key: `${dayjs().valueOf()}`,
        extractionTotalNum:
          state.extractionEasyNum +
          state.extractionHardNum +
          state.extractionMiddleNum,
      };
      if (randomRuleJson.difficultyCondition === "TRUE" && !diff) {
        return context.message.error("请至少选择一道随机题");
      }
      if (randomRuleJson.difficultyCondition === "FALSE") {
        randomRuleJson.extractionTotalNum = 1; // 给总题数设置成1
      } else {
        randomRuleJson.extractionTotalNum = 1;
        const qObj = {
          easy: "extractionEasyNum",
          middle: "extractionMiddleNum",
          hard: "extractionHardNum",
        };
        for (let key in qObj) {
          if (key === diff) {
            // 选择了什么难度的题 就给什么难度的题设置一个题目数为 1
            randomRuleJson[qObj[key]] = 1;
          } else {
            randomRuleJson[qObj[key]] = 0;
          }
        }
      }
      const params = {
        ...currentData,
        randomRuleJson: jsonChange(
          [
            {
              ...randomRuleJson,
            },
          ],
          "toJson",
        ),
        totalScore: (state.eachScore || 0) * state.extractionTotalNum,
      };
      setBigQuestionList((list) => {
        return [
          {
            ...params,
          },
        ];
      });
      close();
    }
  };
  return (
    <Modal
      open
      width={1080}
      title={
        <Alert
          showIcon
          type="warning"
          message="可在试卷上保存抽题规则，当学员开始答题时，系统将会为每个学员随机抽出数量相同，但是题目内容不完全相同的试题。"
        />
      }
      closable={false}
      maskClosable={false}
      onOk={() => submit()}
      onCancel={() => close()}
    >
      <Spin spinning={loading}>
        <h3
          style={{
            margin: "20px 0 10px",
          }}
        >
          筛选条件
        </h3>
        <Form form={form} layout="inline">
          <Form.Item label="题型">
            <Select
              allowClear
              key={dayjs().valueOf()}
              style={{
                width: 160,
              }}
              placeholder="请选择题型"
              defaultValue={state.questionTypeEnum}
              onChange={(e) => handleChange("questionTypeEnum", e)}
            >
              {testType === "THEORY" && (
                <>
                  <Select.Option value="SINGLE_CHOICE">单选题</Select.Option>
                  <Select.Option value="MULTIPLE_CHOICE">多选题</Select.Option>
                  <Select.Option value="JUDGE">判断题</Select.Option>
                </>
              )}
              {testType === "OPERATION" && (
                <Select.Option value="PRACTICAL_OPERATION">
                  实操题
                </Select.Option>
              )}
            </Select>
          </Form.Item>
          {testType === "THEORY" && (
            <Form.Item label="标签" name={'labelName'}>
              <Input onChange={(e) => handleChange("labelName", e.target.value)} placeholder="请输入标签" allowClear />
            </Form.Item>
          )}
        </Form>

        <h3
          style={{
            margin: "20px 0 10px",
          }}
        >
          抽题规则
        </h3>
        <Form>
          <Form.Item label="抽题难度">
            <Radio.Group
              value={state.difficultyCondition}
              onChange={(e) =>
                handleChange("difficultyCondition", e.target.value)
              }
            >
              <Radio value="FALSE">难度随机</Radio>
              <Radio value="TRUE">难度有要求</Radio>
            </Radio.Group>
          </Form.Item>
          {state.difficultyCondition === "FALSE" && (
            <>
              {testType === "THEORY" ? (
                <>
                  <Form.Item
                    label="抽题数量"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          max={handleTotalNum(questionNumList)}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.extractionTotalNum || 0}
                          onChange={(e) =>
                            handleChange("extractionTotalNum", e)
                          }
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        共{handleTotalNum(questionNumList)}道题
                      </div>
                    </div>
                  </Form.Item>
                  <Form.Item
                    required
                    label="每题分数"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.eachScore || 0}
                          onBlur={(e) =>
                            handleChange("eachScore", e.target.value)
                          }
                          // onChange={e => handleChange('eachScore', e)}
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        分
                      </div>
                    </div>
                  </Form.Item>
                </>
              ) : (
                <>
                  <Form.Item
                    label="抽题数量"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <div>
                        共{handleTotalNum(questionNumList)}道题,{" "}
                        {handleTotalNum(questionNumList) > 0
                          ? "随机抽取1题"
                          : ""}
                      </div>
                    </div>
                  </Form.Item>
                </>
              )}
            </>
          )}

          {state.difficultyCondition === "TRUE" && (
            <>
              {testType === "THEORY" ? (
                <>
                  <Form.Item
                    label="抽题数量"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <div
                      style={{
                        gap: 10,
                        marginTop: 10,
                        display: "flex",
                      }}
                    >
                      <div>简单</div>
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          max={parseInt(
                            questionNumList.find((v) => v.difficulty === "easy")
                              ?.num || 0,
                          )}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.extractionEasyNum}
                          onChange={(e) => handleChange("extractionEasyNum", e)}
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        共
                        {questionNumList.find((v) => v.difficulty === "easy")
                          ?.num || 0}
                        道题
                      </div>
                    </div>
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <div>中等</div>
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          max={parseInt(
                            questionNumList.find(
                              (v) => v.difficulty === "middle",
                            )?.num || 0,
                          )}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.extractionMiddleNum || 0}
                          onChange={(e) =>
                            handleChange("extractionMiddleNum", e)
                          }
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        共
                        {questionNumList.find((v) => v.difficulty === "middle")
                          ?.num || 0}
                        道题
                      </div>
                    </div>
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <div>困难</div>
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          max={parseInt(
                            questionNumList.find((v) => v.difficulty === "hard")
                              ?.num || 0,
                          )}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.extractionHardNum || 0}
                          onChange={(e) => handleChange("extractionHardNum", e)}
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        共
                        {questionNumList.find((v) => v.difficulty === "hard")
                          ?.num || 0}
                        道题
                      </div>
                    </div>
                  </Form.Item>
                  <Form.Item
                    required
                    label="每题分数"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <div
                      style={{
                        gap: 10,
                        display: "flex",
                      }}
                    >
                      <Form.Item>
                        <InputNumber
                          min={0}
                          key={dayjs().valueOf()}
                          style={{
                            width: 100,
                          }}
                          precision={0}
                          defaultValue={state.eachScore || 0}
                          onBlur={(e) =>
                            handleChange("eachScore", e.target.value)
                          }
                          // onChange={e => handleChange('eachScore', e)}
                        />
                      </Form.Item>
                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        分
                      </div>
                    </div>
                  </Form.Item>
                </>
              ) : (
                <>
                  <Form.Item
                    label="抽题数量（实操题只能选择一题）"
                    style={{
                      marginBottom: 0,
                    }}
                  >
                    <Radio.Group
                      value={diff}
                      onChange={(e) => setDiff(e.target.value)}
                    >
                      <Space direction="vertical">
                        <Radio
                          value="easy"
                          disabled={
                            !(
                              questionNumList.find(
                                (v) => v.difficulty === "easy",
                              )?.num || 0
                            )
                          }
                        >
                          简单（共
                          {questionNumList.find((v) => v.difficulty === "easy")
                            ?.num || 0}
                          道题）
                        </Radio>
                        <Radio
                          value="middle"
                          disabled={
                            !(
                              questionNumList.find(
                                (v) => v.difficulty === "middle",
                              )?.num || 0
                            )
                          }
                        >
                          中等（共
                          {questionNumList.find(
                            (v) => v.difficulty === "middle",
                          )?.num || 0}
                          道题）
                        </Radio>
                        <Radio
                          value="hard"
                          disabled={
                            !(
                              questionNumList.find(
                                (v) => v.difficulty === "hard",
                              )?.num || 0
                            )
                          }
                        >
                          困难（共
                          {questionNumList.find((v) => v.difficulty === "hard")
                            ?.num || 0}
                          道题）
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                </>
              )}
            </>
          )}
        </Form>
      </Spin>
    </Modal>
  );
};
export default Connect([NS_QUESTION_MANAGE], true)(RandomQuestionModal);
