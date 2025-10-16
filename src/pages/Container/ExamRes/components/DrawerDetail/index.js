import React from "react";

import { tools } from "@cqsjjb/jjb-common-lib";
import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { Drawer, Flex, Tag } from "antd";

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
        选项：
      </div>
      <Flex
        vertical
        gap={8}
        style={{
          marginBottom: 16,
        }}
      >
        {detail?.options?.map((item) => (
          <Flex gap={8} key={item.id}>
            <span
              style={{
                color: "#777",
              }}
            >
              {tools.isBoolEnum(item.optionNum)
                ? tools.isTrueEnum(item.optionNum)
                  ? "A"
                  : "B"
                : item.optionNum}
              .
            </span>
            <div
              style={{
                flex: 1,
                position: "relative",
              }}
              dangerouslySetInnerHTML={{
                __html: tools.isBoolEnum(item.optionNum)
                  ? tools.isTrueEnum(item.optionNum)
                    ? "正确"
                    : "错误"
                  : item.optionName,
              }}
            />
          </Flex>
        ))}
      </Flex>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        答案：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        {tools.isBoolEnum(detail?.questionAnswer)
          ? tools.isTrueEnum(detail?.questionAnswer)
            ? "A"
            : "B"
          : detail?.questionAnswer}
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        难度：
      </div>
      <div
        style={{
          marginBottom: 16,
        }}
      >
        {
          QUESTIONS_LEVEL_OPTIONS.find(
            (item) => item.value === detail?.difficulty,
          )?.label
        }
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        解析：
      </div>
      <div
        style={{
          position: "relative",
        }}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: detail.questionAnalysis,
          }}
        />
      </div>
      <div
        style={{
          color: "#777",
          marginBottom: 8,
        }}
      >
        标签：
      </div>
      <div
        style={{
          position: "relative",
        }}
      >
        {detail?.labelNames && detail?.labelNames.split(',').map?.((item) => (
          <Tag >{item}</Tag>
        ))}
      </div>
    </div>
  );
}

export default Connect([NS_EXAM_RES], true)(DrawerDetail);
