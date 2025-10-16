import React from "react";
import dayjs from "dayjs";
import PageLayout from "jjb-react-admin-component-new/PageLayout";
import SearchForm from "@cqsjjb/jjb-react-admin-component/SearchForm";
import TableAction from "@cqsjjb/jjb-react-admin-component/TableAction";

import { Connect } from "@cqsjjb/jjb-dva-runtime";
import { tools } from "@cqsjjb/jjb-common-lib";
import { AntdTableFuncControl } from "@cqsjjb/jjb-common-decorator/antd";
import {
  Button,
  Col,
  Form,
  Input,
  message,
  Modal,
  Select,
  Space,
  Tabs,
  Table,
  Tag,
} from "antd";
import { CopyOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";

import { NS_EXAM_RES } from "~/enumerate/namespace";
import { InjectContext } from "~/enumerate/context";
import {
  createOptions,
  QUESTION_TYPE_ENUM,
  COURSE_CHANNEL_ENUM,
  DIFFICULTY_TYPE_ENUM,
} from "~/enumerate/types";
import AddOperation from "./components/AddOperation";
import ModalImport from "./components/ModalImport";
import DrawerDetail from "./components/DrawerDetail";
import DrawerDetailOperation from "./components/DrawerDetailOperation";

import ModalQuestionsEnter from "~/components/ModalQuestionsEnter";
import SelectModal from "./components/SelectModal";

import "./index.less";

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
    activeKey: "THEORY",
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


  /**
   * @description 加载数据
   * @returns {Promise<object>}
   */
  loadData() {
    const { activeKey } = this.state;
    this.props.pageAction({
      ...tools.router.query,
      questionTypeEnumQry: activeKey,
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
    tools.router.query = {
      ...tools.router.query,
      ...values,
      pageSize: 10,
      pageIndex: 1,
    };
    this.loadData();
  }

  /**
   * @description 删除
   * @param id {string}
   */
  onDelete({ id }) {
    Modal.confirm({
      content: "确认删除该条数据？",
      onOk: async () => {
        const res = await this.props.deleteAction({
          id,
        });
        if (res.success) {
          message.success("删除成功");
          this.loadData();
        }
      },
    });
  }

  /**
   * @description 勾选的列表是否已存在已备案的数据
   * @returns {boolean}
   */
  isHaveReact() {
    const { resDetailData } = this.props.examRes;
    let flag = false;
    if (resDetailData?.mediaConfig?.recordEnum === "TRUE") {
      this.state.rows.forEach((v) => {
        if (v.recordStatus === "RECORDED") {
          flag = true;
        }
      });
    }
    return flag;
  }

  /**
   * @description 删除
   */
  onDeleteMulti() {
    Modal.confirm({
      title: `确定将这${this.state.selectedRowKeys.length}项删除吗？`,
      content: "删除后不可恢复，请谨慎操作",
      onOk: async () => {
        const res = await this.props.deleteMultiAction({
          ids: this.state.selectedRowKeys.toString(),
        });
        if (res.success) {
          message.success("删除成功");
          this.loadData();
          this.setState({
            selectedRowKeys: [],
          });
        }
      },
    });
  }

  /**
   * @description tabs切换
   * @param type
   */
  onTabsChange(type) {
    tools.router.query = {
      pageSize: 10,
      pageIndex: 1,
    };
    this.setState({
      activeKey: type,
    });
    const obj = {};
    Object.keys(this.form.current.getFieldsValue()).forEach(
      (key) => (obj[key] = undefined),
    );
    this.form.current.setFieldsValue(obj);
    this.form.current.submit();
  }

  render() {
    const { total, loading, dataSource } = this.props.examRes;

    const { activeKey, addOperationConfig, selectModalConfig } = this.state;
    const {
      pageSize = "10",
      pageIndex = "1",
      categorizeId,
    } = tools.router.query;
    const { scrollY } = this.props;

    return (
      <PageLayout
        class
        title="试题资源"
        extra={
          <Col>
            <Space>
              {
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  loading={loading}
                  onClick={() => {
                    if (activeKey === "THEORY") {
                      this.setState({
                        showQuestionsEnter: true,
                        detail: null,
                      });
                    } else {
                      this.setState({
                        addOperationConfig: {
                          record: null,
                          visible: true,
                        },
                      });
                    }
                  }}
                >
                  新增试题
                </Button>
              }
              {activeKey === "THEORY" && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    this.setState({
                      selectModalConfig: {
                        visible: true,
                      },
                    });
                  }}
                >
                  选择试题
                </Button>
              )}
              {
                <Button
                  ghost
                  type="primary"
                  icon={<CopyOutlined />}
                  loading={loading}
                  disabled={!this.state.selectedRowKeys.length}
                  onClick={() =>
                    Modal.confirm({
                      title: "确认复制勾选项吗",
                      onOk: () => {
                        return new Promise((resolve, reject) => {
                          this.props
                            .copyAction({
                              ids: this.state.selectedRowKeys,
                            })
                            .then((res) => {
                              if (res.success) {
                                resolve();
                                this.context.message.success("复制成功");
                                this.loadData();
                                this.setState({
                                  selectedRowKeys: [],
                                });
                              } else {
                                reject();
                              }
                            });
                        });
                      },
                    })
                  }
                >
                  复制
                </Button>
              }
              {
                <Button
                  ghost
                  danger
                  icon={<DeleteOutlined />}
                  loading={loading}
                  disabled={
                    !this.state.selectedRowKeys.length || this.isHaveReact()
                  }
                  onClick={() => this.onDeleteMulti()}
                >
                  删除
                </Button>
              }
            </Space>
          </Col>
        }
      >
        <Tabs
          onChange={(e) => {
            this.onTabsChange(e);
          }}
          activeKey={activeKey}
          items={[
            {
              key: "THEORY",
              label: "理论题",
              children: (
                <div>
                  <SearchForm
                    expand
                    style={{
                      marginBottom: 16,
                    }}
                    loading={loading}
                    formLine={[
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
                      </Form.Item>,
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
                      <Form.Item noStyle name="supplierName">
                        <Input allowClear placeholder="搜索供应商" />
                      </Form.Item>,
                      <Form.Item noStyle name="labelNames">
                        <Input allowClear placeholder="搜索标签" />
                      </Form.Item>,
                    ].filter((i) => !!i)}
                    initialValues={{
                      ...tools.router.query,
                      createTime:
                        tools.router.query.startCreateTime &&
                        tools.router.query.endCreateTime
                          ? [
                              dayjs(tools.router.query.startCreateTime),
                              dayjs(tools.router.query.endCreateTime),
                            ]
                          : undefined,
                      updateTime:
                        tools.router.query.startUpdateTime &&
                        tools.router.query.endUpdateTime
                          ? [
                              dayjs(tools.router.query.startUpdateTime),
                              dayjs(tools.router.query.endUpdateTime),
                            ]
                          : undefined,
                    }}
                    onRef={(ref) => (this.form = ref)}
                    onReset={() => {
                      const obj = {};
                      Object.keys(this.form.current.getFieldsValue()).forEach(
                        (key) => (obj[key] = undefined),
                      );
                      this.form.current.setFieldsValue(obj);
                      tools.router.query = {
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
                    }}
                    columns={[
                      {
                        title: "题型",
                        width: 80,
                        ellipsis: true,
                        render: (_, row) =>
                          QUESTION_TYPE_ENUM[row.questionTypeEnum],
                      },
                      {
                        title: "题目",
                        ellipsis: true,
                        render: (_, row) =>
                          tools.textPlaceholder(
                            row.questionStem?.replace(/<[^>]*>?/g, ""),
                          ),
                      },
                      {
                        title: "供应商",
                        width: 200,
                        ellipsis: true,
                        render: (_, row) =>
                          tools.textPlaceholder(row.supplierName),
                      },
                      {
                        title: "难度",
                        width: 100,
                        render: (_, row) =>
                          tools.textPlaceholder(
                            DIFFICULTY_TYPE_ENUM[row.difficulty],
                          ),
                      },
                      {
                        title: "标签",
                        width: 270,
                        render: (_, row) =>
                          row.labelNames
                            ? row.labelNames
                                ?.split(",")
                                .map((i) => <Tag>{i}</Tag>)
                            : "--",
                      },

                      {
                        title: "操作",
                        width: 180,
                        render: (_, row) => (
                          <TableAction>
                            {
                              <a
                                onClick={() => {
                                  this.setState({
                                    showDetail: true,
                                    detail: row,
                                  });
                                }}
                              >
                                详情
                              </a>
                            }
                            {row.recordStatus === "NOT_RECORD" && (
                              <a
                                style={{
                                  display:
                                    [
                                      "FAILED",
                                      "NOT_ARRAIGNED",
                                      "RETRACTED",
                                    ].includes(row.auditStatus) &&
                                    ["NOT_RECORD"].includes(row.recordStatus)
                                      ? "block"
                                      : "none",
                                }}
                                onClick={() => {
                                  this.setState({
                                    showQuestionsEnter: true,
                                    detail: row,
                                  });
                                }}
                              >
                                编辑
                              </a>
                            )}
                            {row.recordStatus === "NOT_RECORD" && (
                              <a
                                style={{
                                  display:
                                    [
                                      "FAILED",
                                      "NOT_ARRAIGNED",
                                      "RETRACTED",
                                    ].includes(row.auditStatus) &&
                                    ["NOT_RECORD"].includes(row.recordStatus)
                                      ? "block"
                                      : "none",
                                }}
                                onClick={() => this.onDelete(row)}
                              >
                                删除
                              </a>
                            )}
                          </TableAction>
                        ),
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
                        tools.router.query = {
                          pageIndex: $page,
                        };
                        this.loadData();
                      },
                      onShowSizeChange: ($page, $size) => {
                        tools.router.query = {
                          pageSize: $size,
                          pageIndex: $page,
                        };
                        this.loadData();
                      },
                    }}
                    rowSelection={{
                      fixed: true,
                      selectedRowKeys: this.state.selectedRowKeys,
                      onChange: (selectedRowKeys, rows) => {
                        this.setState({
                          rows,
                          selectedRowKeys,
                        });
                      },
                    }}
                  />
                </div>
              ),
            },
            {
              key: "PRACTICAL_OPERATION",
              label: "实操题",
              children: (
                <div>
                  <SearchForm
                    expand
                    style={{
                      marginBottom: 16,
                    }}
                    loading={loading}
                    formLine={[
                      <Form.Item noStyle name="questionStem">
                        <Input allowClear placeholder="搜索题目" />
                      </Form.Item>,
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
                    ].filter((i) => !!i)}
                    initialValues={{
                      ...tools.router.query,
                      createTime:
                        tools.router.query.startCreateTime &&
                        tools.router.query.endCreateTime
                          ? [
                              dayjs(tools.router.query.startCreateTime),
                              dayjs(tools.router.query.endCreateTime),
                            ]
                          : undefined,
                      updateTime:
                        tools.router.query.startUpdateTime &&
                        tools.router.query.endUpdateTime
                          ? [
                              dayjs(tools.router.query.startUpdateTime),
                              dayjs(tools.router.query.endUpdateTime),
                            ]
                          : undefined,
                    }}
                    onRef={(ref) => (this.form = ref)}
                    onReset={() => {
                      const obj = {};
                      Object.keys(this.form.current.getFieldsValue()).forEach(
                        (key) => (obj[key] = undefined),
                      );
                      this.form.current.setFieldsValue(obj);
                      tools.router.query = {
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
                    }}
                    columns={[
                      {
                        title: "题目",
                        ellipsis: true,
                        render: (_, row) =>
                          tools.textPlaceholder(
                            row.questionStem?.replace(/<[^>]*>?/g, ""),
                          ),
                      },
                      {
                        title: "难度",
                        width: 100,
                        render: (_, row) =>
                          tools.textPlaceholder(
                            DIFFICULTY_TYPE_ENUM[row.difficulty],
                          ),
                      },

                      {
                        title: "操作",
                        fixed: "right",
                        width: 180,
                        render: (_, row) => (
                          <TableAction>
                            {
                              <a
                                onClick={() => {
                                  this.setState({
                                    showDetailOperation: true,
                                    detail: row,
                                  });
                                }}
                              >
                                详情
                              </a>
                            }
                            {
                              <a
                                style={{
                                  display:
                                    [
                                      "FAILED",
                                      "NOT_ARRAIGNED",
                                      "RETRACTED",
                                    ].includes(row.auditStatus) &&
                                    ["NOT_RECORD"].includes(row.recordStatus)
                                      ? "block"
                                      : "none",
                                }}
                                onClick={() => {
                                  this.setState({
                                    addOperationConfig: {
                                      record: row,
                                      visible: true,
                                    },
                                  });
                                }}
                              >
                                编辑
                              </a>
                            }
                            {
                              <a
                                style={{
                                  display:
                                    [
                                      "FAILED",
                                      "NOT_ARRAIGNED",
                                      "RETRACTED",
                                    ].includes(row.auditStatus) &&
                                    ["NOT_RECORD"].includes(row.recordStatus)
                                      ? "block"
                                      : "none",
                                }}
                                onClick={() => this.onDelete(row)}
                              >
                                删除
                              </a>
                            }
                          </TableAction>
                        ),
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
                        tools.router.query = {
                          pageIndex: $page,
                        };
                        this.loadData();
                      },
                      onShowSizeChange: ($page, $size) => {
                        tools.router.query = {
                          pageSize: $size,
                          pageIndex: $page,
                        };
                        this.loadData();
                      },
                    }}
                    rowSelection={{
                      fixed: true,
                      selectedRowKeys: this.state.selectedRowKeys,
                      onChange: (selectedRowKeys, rows) => {
                        this.setState({
                          rows,
                          selectedRowKeys,
                        });
                      },
                    }}
                  />
                </div>
              ),
            },
          ]}
        />

        {this.state.showDetail && (
          <DrawerDetail
            close={() => this.setState({ showDetail: false })}
            detail={this.state.detail}
          />
        )}
        {this.state.showDetailOperation && (
          <DrawerDetailOperation
            close={() => this.setState({ showDetailOperation: false })}
            detail={this.state.detail}
          />
        )}
        {this.state.showImport && (
          <ModalImport
            close={() =>
              this.setState(
                {
                  showImport: false,
                },
                () => this.loadData(),
              )
            }
            categorizeId={categorizeId}
          />
        )}
        {addOperationConfig.visible && (
          <AddOperation
            onCancel={() =>
              this.setState({
                addOperationConfig: {
                  visible: false,
                  record: null,
                },
              })
            }
            record={addOperationConfig.record}
            loadData={this.loadData.bind(this)}
          />
        )}

        {this.state.showQuestionsEnter && (
          <ModalQuestionsEnter
            onCancel={() =>
              this.setState({ detail: {}, showQuestionsEnter: false })
            }
            onOk={() =>
              this.setState({ detail: {}, showQuestionsEnter: false }, () =>
                this.loadData(),
              )
            }
            detail={this.state.detail}
          />
        )}
        {selectModalConfig.visible && (
          <SelectModal
            context={this.context}
            onCancel={() =>
              this.setState({
                selectModalConfig: {
                  visible: false,
                },
              })
            }
            loadData={this.loadData.bind(this)}
          />
        )}
      </PageLayout>
    );
  }
}
