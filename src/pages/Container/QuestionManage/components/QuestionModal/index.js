import React from "react";
import dayjs from "dayjs";
import PageLayout from "jjb-react-admin-component-new/PageLayout";
import SearchForm from "@cqsjjb/jjb-react-admin-component/SearchForm";
import TableAction from "@cqsjjb/jjb-react-admin-component/TableAction";

import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { tools } from "@cqsjjb/jjb-common-lib";
import { AntdTableFuncControl } from "@cqsjjb/jjb-common-decorator/antd";
import { Form, Input, Select, Table, Modal, Tag } from "antd";

import { NS_EXAM_RES } from "~/enumerate/namespace";
import { InjectContext } from "~/enumerate/context";
import {
  createOptions,
  QUESTION_TYPE_ENUM,
  DIFFICULTY_TYPE_ENUM,
} from "~/enumerate/types";

let params = {};
@Connect([NS_EXAM_RES], true)
@AntdTableFuncControl
export default class ExamRes extends React.Component {
  table = React.createRef();
  form = React.createRef();
  state = {
    rows: [],
    detail: {},
    showSet: false,
    showDetail: false,
    showDetailOperation: false,
    selectedRowKeys: [],
    treeSearchValue: "",
    showImportOld: false,
    mediaConfig: {},
    treeHeight: 0,
    showQuestionsEnter: false,
    selectModalConfig: {
      visible: false,
    },
    addOperationConfig: {
      record: null,
      visible: false,
    },
  };

  static contextType = InjectContext;

  componentDidMount() {
    this.loadData();
  }

  /**
   * @description 加载数据
   * @returns {Promise<object>}
   */
  loadData() {
    this.props.pageAction({
      ...params,
      questionTypeEnumQry:
        this.props.paperTypeEnum === "OPERATION"
          ? "PRACTICAL_OPERATION"
          : "THEORY",
    });
  }

  /**
   * @description 查询
   * @param values {object}
   */
  onFinish(values) {
    const { createTime, updateTime } = values;
    delete values.createTime;
    delete values.updateTime;
    if (createTime) {
      values.startCreateTime = createTime[0].format("YYYY-MM-DD HH:mm:ss");
      values.endCreateTime = createTime[1].format("YYYY-MM-DD HH:mm:ss");
    }
    if (updateTime) {
      values.startUpdateTime = updateTime[0].format("YYYY-MM-DD HH:mm:ss");
      values.endUpdateTime = updateTime[1].format("YYYY-MM-DD HH:mm:ss");
    }
    params = {
      ...params,
      ...values,
      pageSize: 10,
      pageIndex: 1,
    };
    this.loadData();
  }

  render() {
    const { total, loading, dataSource } = this.props.examRes;

    const { pageSize = "10", pageIndex = "1", categorizeId } = params;
    const { scrollY, onCancel, onOk } = this.props;
    return (
      <Modal
        width={1000}
        title={this.props.paperTypeEnum === "OPERATION" ? "实操题" : "理论题"}
        open
        onCancel={onCancel}
        onOk={() => {
          onOk({
            selectedRows: this.state.rows,
          });
        }}
      >
        <SearchForm
          expand
          style={{
            marginBottom: 16,
          }}
          loading={loading}
          formLine={[
            this.props.paperTypeEnum === "THEORY" && (
              <Form.Item noStyle name="questionTypeEnum">
                <Select
                  allowClear
                  label="题型"
                  style={{
                    width: "100%",
                  }}
                  options={createOptions(QUESTION_TYPE_ENUM)}
                  placeholder="请选择题型"
                />
              </Form.Item>
            ),
            <Form.Item noStyle name="difficulty">
              <Select
                allowClear
                label="难度"
                style={{
                  width: "100%",
                }}
                options={createOptions(DIFFICULTY_TYPE_ENUM)}
                placeholder="请选择难度"
              />
            </Form.Item>,
            <Form.Item noStyle name="questionStem">
              <Input allowClear placeholder="搜索题目" />
            </Form.Item>,
            this.props.paperTypeEnum === "THEORY" && (
              <Form.Item noStyle name="supplierName">
                <Input allowClear placeholder="搜索供应商" />
              </Form.Item>
            ),
            this.props.paperTypeEnum === "THEORY" && (
              <Form.Item noStyle name="labelNames">
                <Input allowClear placeholder="搜索标签" />
              </Form.Item>
            ),
          ].filter((i) => !!i)}
          initialValues={{
            ...params,
            createTime:
              params.startCreateTime && params.endCreateTime
                ? [dayjs(params.startCreateTime), dayjs(params.endCreateTime)]
                : undefined,
            updateTime:
              params.startUpdateTime && params.endUpdateTime
                ? [dayjs(params.startUpdateTime), dayjs(params.endUpdateTime)]
                : undefined,
          }}
          onRef={(ref) => (this.form = ref)}
          onReset={() => {
            const obj = {};
            Object.keys(this.form.current.getFieldsValue()).forEach(
              (key) => (obj[key] = undefined),
            );
            this.form.current.setFieldsValue(obj);
            params = {
              startCreateTime: undefined,
              endCreateTime: undefined,
              startUpdateTime: undefined,
              endUpdateTime: undefined,
            };
            this.form.current.submit();
          }}
          onFinish={(values) => this.onFinish(values)}
        />
        <Table
          rowKey="id"
          scroll={{
            y: scrollY,
            x: this.props.paperTypeEnum === "THEORY" ? 1000 : 800,
          }}
          columns={[
            this.props.paperTypeEnum === "THEORY" && {
              title: "题型",
              width: 80,
              ellipsis: true,
              render: (_, row) => QUESTION_TYPE_ENUM[row.questionTypeEnum],
            },
            {
              title: "题目",
              ellipsis: true,
              render: (_, row) =>
                tools.textPlaceholder(
                  row.questionStem?.replace(/<[^>]*>?/g, ""),
                ),
            },
            this.props.paperTypeEnum === "THEORY" && {
              title: "供应商",
              width: 200,
              ellipsis: true,
              render: (_, row) => tools.textPlaceholder(row.supplierName),
            },
            {
              title: "难度",
              width: 100,
              render: (_, row) =>
                tools.textPlaceholder(DIFFICULTY_TYPE_ENUM[row.difficulty]),
            },
            this.props.paperTypeEnum === "THEORY" && {
              title: "标签",
              width: 240,
              render: (_, row) =>
                row.labelNames
                  ? row.labelNames?.split(",").map((i) => <Tag>{i}</Tag>)
                  : "--",
            },
          ].filter((i) => !!i)}
          loading={loading}
          dataSource={dataSource}
          pagination={{
            total,
            current: parseInt(pageIndex, 0),
            pageSize: parseInt(pageSize, 0),
            showTotal: (value) => `共 ${value} 条数据`,
            showQuickJumper: true,
            showSizeChanger: true,
            onChange: ($page) => {
              params = {
                pageIndex: $page,
              };
              this.loadData();
            },
            onShowSizeChange: ($page, $size) => {
              params = {
                pageSize: $size,
                pageIndex: $page,
              };
              this.loadData();
            },
          }}
          rowSelection={{
            fixed: true,
            type: this.props.paperTypeEnum === "THEORY" ? "checkbox" : "radio",
            selectedRowKeys: this.state.selectedRowKeys,
            onChange: (selectedRowKeys, rows) => {
              this.setState({
                rows,
                selectedRowKeys,
              });
            },
          }}
        />
      </Modal>
    );
  }
}
