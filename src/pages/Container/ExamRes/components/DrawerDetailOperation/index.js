import React from "react";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { Card, Checkbox, Drawer, Flex, Table } from "antd";

import { NS_EXAM_RES } from "~/enumerate/namespace";
import {
  QUESTIONS_TYPE_OPTIONS,
  QUESTIONS_LEVEL_OPTIONS,
} from "~/components/ModalQuestionsEnter/constant";

function DrawerDetail(props) {
  const [detail, setDetail] = React.useState(undefined);
  React.useEffect(() => {
    props
      .detailAction({
        id: props.detail.id,
      })
      .then((res) => {
        setDetail(tools.toObject(res.data));
      });
  }, [props.detail]);
  console.log(detail);
  if (!detail) return null;
  return (
    <Drawer
      open
      destroyOnHidden
      title="详情"
      width={600}
      maskClosable={false}
      onClose={() => props.close()}
    >
      <QuestionDetail detail={detail} />
    </Drawer>
  );
}

export function QuestionDetail({ detail = {} }) {
  return (
    <div
      style={{
        padding: 16,
        border: "1px solid #e8e8e8",
        backgroundColor: "#f5f5f5",
        borderRadius: 4,
        marginBottom: 16,
        overflow: "auto",
      }}
    >
      <div
        style={{
          fontSize: 16,
          fontWeight: 500,
          marginBottom: 16,
        }}
      >
        {
          QUESTIONS_TYPE_OPTIONS.find(
            (item) => item.value === detail?.questionTypeEnum,
          )?.label
        }
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        题目：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: detail.questionStem,
          }}
        />
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        说明：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: detail.questionDescription,
          }}
        />
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        答题时间：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        <div>{detail.examQueTime}分钟</div>
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        试题总分：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        <div>{detail.examQueScore}分</div>
      </div>
      {detail.optionsList?.map((item) => {
        return (
          <Card style={{ marginBottom: 8 }}>
            <h4>{item.optionItem}</h4>
            <Flex align={"center"} justify={"space-between"}>
              <Checkbox disabled checked={item.buckleEnum === "TRUE"}>
                是否为扣分项
              </Checkbox>
              {item.totalScore && <div>{item.totalScore}分</div>}
            </Flex>
            <Table
              pagination={false}
              columns={[
                { title: "考试内容", dataIndex: "optionContent" },
                { title: "评分标准", dataIndex: "optionScoreContent" },
                { title: "配分", dataIndex: "optionRaction" },
              ]}
              dataSource={item.options}
            ></Table>
          </Card>
        );
      })}
    </div>
  );
}

export default Connect([NS_EXAM_RES], true)(DrawerDetail);
