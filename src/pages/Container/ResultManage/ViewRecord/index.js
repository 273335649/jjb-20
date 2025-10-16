import React, { useEffect, useState } from "react";
import { Modal } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";

import { codeList } from "~/enumerate/constant/index";

import "./index.less";

function arraysEqual(arr1, arr2) {
  // 检查数组长度是否相同
  if (arr1.length !== arr2.length) {
    return false;
  }

  // 检查每个元素是否相同
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) {
      return false;
    }
  }

  return true;
}

const Index = ({ record, visible, title = "", onCancel }) => {
  const [models, setModels] = useState([]);
  const [operationModels, setOperationModels] = useState([]);

  const generateOption = (question) => {
    const list = [];
    question?.options?.forEach((item, index) => {
      if (item.rightEnum === "TRUE") {
        list.push(codeList[index]);
      }
    });
    return list.toString();
  };

  useEffect(() => {
    if (record.outExamTheoryAnswerCo) {
      if(record.examType==='THEORY'){
        const examJson = (record.outExamTheoryAnswerCo)
        const questions = examJson.models.map(item => item.questions).flat();
        const map= {};
        questions.forEach(item=>{
          map[item.id]= item;
        });
        if(record.outExamTheoryResultList){
          (record.outExamTheoryResultList).forEach(item => {
            const section = map[item.questionId];
            section.result = item;
            item.optionIdList.forEach(single => {
              let flag='FALSE';
              if(arraysEqual(section.answers,item.optionIdList)){
                flag= 'TRUE';
                section.getScore=  section.score;
              }
              section.options.forEach(child=>{
                if(single===child.id){
                  child.chooseEnum= flag;
                }
              })
            });
          });
        }
        setModels(examJson.models);
      }
      if (record.examType === "OPERATION") {
        const examJson = (record.outExamTheoryAnswerCo);
        const questions = examJson.models.map((item) => item.questions).flat();
        if (record.outExamOperationResultList) {
          const map = {};
          (record.outExamOperationResultList).forEach((item) => {
            if (Number(item.deductPoints)) {
              map[item.optionId] = Number(item.deductPoints);
            }
          });
          questions.forEach((item) => {
            item.optionsList?.forEach((child) => {
              let score = 0;
              child.sumScore = child.options.reduce((acc, cur) => {
                if (map[cur.id]) {
                  cur.deductPointsFlag = true;
                  score +=  map[cur.id];
                }
                return acc + cur.optionScore;
              }, 0);
              child.getScore = child.sumScore - score;
            });
          });
        }
        setOperationModels(questions);
      }
    }
  }, []);
  return (
    <Modal
      open
      width={1000}
      style={{ top: 10 }}
      title={title}
      footer={null}
      onCancel={onCancel}
      className="view-record-container"
    >
      {models.map((item, index) => {
        return (
          <div className={"view-record-item"} key={index}>
            <div className={"section-title"}>{item.modelTitle}</div>
            <div>
              {item.questions?.map((question, index) => {
                return (
                  <div key={question.id} className="section-content">
                    <div className="question-title">
                      <div>{`${index + 1}.`}</div>
                      <div
                        dangerouslySetInnerHTML={{
                          __html: question.questionStem,
                        }}
                      />
                    </div>
                    <div className="question-option">
                      {question.options?.map((option, index) => (
                        <div key={option.id}>
                          {option.chooseEnum &&
                            (option.chooseEnum === "TRUE" ? (
                              <CheckOutlined
                                style={{
                                  color: "rgba(65, 206, 151)",
                                  fontSize: "18px",
                                }}
                              />
                            ) : (
                              <CloseOutlined
                                style={{
                                  color: "rgba(253, 12, 12)",
                                  fontSize: "18px",
                                }}
                              />
                            ))}
                          <div>{`${codeList[index]}. `}</div>
                          <div
                            dangerouslySetInnerHTML={{
                              __html: option.optionName,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="question-result">
                      <div>得分：{question.getScore || 0}分</div>
                      <div>分值：{question.score}分</div>
                      <div>正确答案：{generateOption(question)}</div>
                    </div>
                    <div></div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {operationModels.map((item, index) => {
        return (
          <div className={"view-record-item"} key={index}>
            <div
              className={"section-title"}
              dangerouslySetInnerHTML={{ __html: item.questionStem }}
            ></div>
            <div>
              {item.optionsList?.map((question, index) => {
                return (
                  <div key={question.optionItem} className="section-content">
                    <div className="question-title">
                      <div>{`${index + 1}.`}</div>
                      <div>{question.optionItem}</div>
                    </div>
                    <div className="question-option">
                      {question.options?.map((option, index) => (
                        <div key={option.id}>
                          {option.deductPointsFlag && (
                            <CloseOutlined
                              style={{
                                color: "rgba(253, 12, 12)",
                                fontSize: "18px",
                              }}
                            />
                          )}
                          <div>{`${codeList[index]}. `}</div>
                          <div>{option.optionScoreContent}</div>
                        </div>
                      ))}
                    </div>
                    <div className="question-result">
                      <div>得分：{question.getScore|| 0}分</div>
                      <div>分值：{question.sumScore}分</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </Modal>
  );
};

export default Index;
