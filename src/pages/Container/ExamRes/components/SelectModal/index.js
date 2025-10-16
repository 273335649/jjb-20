import React from "react";
import dayjs from "dayjs";
import SearchForm from "@cqsjjb/jjb-react-admin-component/SearchForm";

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
  Popover,
  Row,
  Select,
  Space,
  Spin,
  Splitter,
  Tree,
  DatePicker,
  Table,
} from "antd";

import { revolvePage, treeTool } from "~/enumerate/tools";
import { NS_EXAM_RES, NS_GLOBAL } from "~/enumerate/namespace";
import {
  createOptions,
  QUESTION_TYPE_ENUM,
  COURSE_CHANNEL_ENUM,
  DIFFICULTY_TYPE_ENUM,
} from "~/enumerate/types";

import "./index.less";
import { selectExams } from "../../../../../api/examRes";

let ctx;
let searchParams = {};
@Connect([NS_EXAM_RES, NS_GLOBAL], true)
@AntdTableFuncControl
export default class ExamRes extends React.Component {
  table = React.createRef();
  form = React.createRef();
  leftPaneRef = React.createRef();
  state = {
    rows: [],
    detail: {},
    showSet: false,
    showDetail: false,
    selectedRowKeys: [],
    treeSearchValue: "",
    showImportOld: false,
    showCopyOrMove: false,
    showRelateVideoList: false,
    mediaConfig: {},
    treeHeight: 0,
    showQuestionsEnter: false,
  };
  calcTreeHeight() {
    ctx.setState({
      treeHeight: ctx.leftPaneRef.current?.clientHeight,
    });
  }
  get treeData() {
    const { categorizesTree } = this.props.examRes;
    return treeTool.filterNode(categorizesTree, (d) =>
      d.categorizeName.includes(this.state.treeSearchValue),
    );
  }

  componentDidMount() {
    ctx = this;
    // 获取分类树
    this.loadTree();
    // 标签列表
    this.props.labelListAction();
    // 工种列表
    this.props.jobListAction();
    // 制作人列表
    this.props.producerListAction();
    // 获取区域
    this.props.regionsAction();
    // 获取配置
    this.props?.getConfigAction().then((res) => {
      if (res.success) {
        const { mediaConfig } = res.data;
        this.state.mediaConfig = mediaConfig;
      }
    });
    // 获取供应商
    this.props.supplierTreeAction();
    // 获取组织
    this.props.orgListAction();
    // 计算树高度
    this.calcTreeHeight();
    // 监听窗口大小变化
    window.addEventListener("resize", this.calcTreeHeight);
  }
  componentWillUnmount() {
    // 移除窗口大小变化监听
    window.removeEventListener("resize", this.calcTreeHeight);
  }
  /**
   * @description 加载分类树
   * @returns {Promise<object>}
   */
  async loadTree() {
    const res = await this.props.getAuthTreeAction({
      bizTypeEnum: "PUBLIC",
    });
    const data = tools.toArray(res.data);
    const [item] = data;
    searchParams = {
      pageSize: 10,
      pageIndex: 1,
      categorizeId: item?.id,
      ...searchParams,
    };
    this.loadData();
    this.setState({
      expandedKeys: treeTool
        .findParentIdsById(data, searchParams.categorizeId)
        .filter(Boolean),
    });
    this.props.resDetailAction();
  }

  /**
   * @description 加载数据
   * @returns {Promise<object>}
   */
  loadData() {
    this.props.pageActionRes({
      ...searchParams,
      bizTypeEnum: "PUBLIC",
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
    searchParams = {
      ...searchParams,
      ...values,
      pageSize: 10,
      pageIndex: 1,
    };
    this.loadData();
  }

  render() {
    const {
      resTotal,
      resLoading,
      resDataSource,
      categorizesTreeLoading,
      regions = [],
      jobList = [],
      producerList = [],
      confirmLoading,
    } = this.props.examRes;
    const { onCancel, selectExams, loadData, context, scrollY } = this.props;
    const {
      pageSize = "10",
      pageIndex = "1",
      categorizeId,
    } = searchParams || {};
    return (
      <Modal
        title="选择试题"
        open
        width={1200}
        confirmLoading={confirmLoading}
        onOk={() => {
          selectExams({
            questionResourceList: this.state.rows,
          }).then(res=>{
            if(res.success){
              loadData()
              onCancel()
              context.message.success("添加成功")
            }
            else{
              context.message.error(res.message)
            }
          })
        }}
        onCancel={onCancel}
      >
        <Splitter>
          <Splitter.Panel
            size={320}
            style={{
              paddingRight: 16,
            }}
          >
            <div
              ref={this.leftPaneRef}
              style={{
                padding: 16,
                border: "1px solid #D9D9D9",
                borderRadius: 8,
                height: "100%",
              }}
            >
              <Input
                style={{
                  marginBottom: 16,
                }}
                placeholder="请筛选分类"
                onChange={(e) =>
                  this.setState({
                    treeSearchValue: e.target.value,
                  })
                }
              />
              <Spin spinning={categorizesTreeLoading}>
                <Tree
                  blockNode
                  height={this.state.treeHeight - 78}
                  treeData={this.treeData}
                  fieldNames={{
                    title: "categorizeName",
                    key: "id",
                  }}
                  titleRender={(item) => {
                    return (
                      <Row
                        style={{
                          padding: "0 10px",
                          borderRadius: 10,
                          color: item.authEnum === "FALSE" ? "#b5b5b5" : "",
                          cursor:
                            item.authEnum === "FALSE" ? "not-allowed" : "",
                        }}
                        justify="space-between"
                      >
                        <Col>{item.categorizeName}</Col>
                      </Row>
                    );
                  }}
                  expandedKeys={this.state.expandedKeys}
                  selectedKeys={[categorizeId]}
                  onSelect={(selectKeys, e) => {
                    if (e.node.authEnum === "FALSE") {
                      return message.warning("暂无访问权限");
                    }
                    const { id, parentIds } = e.node;
                    this.onFinish({
                      categorizeId: id,
                    });
                  }}
                  onExpand={(expandedKeys) =>
                    this.setState({
                      expandedKeys,
                    })
                  }
                />
              </Spin>
            </div>
          </Splitter.Panel>
          <Splitter.Panel
            style={{
              paddingLeft: 16,
              overflow: "hidden",
            }}
          >
            <SearchForm
              expand
              style={{
                marginBottom: 16,
              }}
              loading={resLoading}
              formLine={[
                <Form.Item noStyle name="jobTypeId">
                  <Select
                    allowClear
                    style={{
                      width: "100%",
                    }}
                    options={jobList}
                    fieldNames={{
                      label: "jobTypeName",
                      value: "id",
                    }}
                    placeholder="请选择工种"
                    filterOption={(input, option) =>
                      option.jobTypeName?.indexOf?.(input) !== -1
                    }
                  />
                </Form.Item>,
                <Form.Item noStyle name="yearValue">
                  <Select
                    allowClear
                    style={{
                      width: "100%",
                    }}
                    placeholder="请选择年份"
                  >
                    {Array(15)
                      .fill()
                      .map((_, index) => {
                        const label = new Date().getFullYear() - index;
                        return (
                          <Select.Option key={index} value={label}>
                            {label}
                          </Select.Option>
                        );
                      })}
                  </Select>
                </Form.Item>,
                <Form.Item noStyle name="regionCode">
                  <Select
                    allowClear
                    showSearch
                    style={{
                      width: "100%",
                    }}
                    options={regions}
                    fieldNames={{
                      label: "dictLabel",
                      value: "dictValue",
                    }}
                    placeholder="请选择区域"
                    filterOption={(input, option) =>
                      option.dictLabel?.indexOf?.(input) !== -1
                    }
                  />
                </Form.Item>,
                <Form.Item noStyle name="courseChannelEnum">
                  <Select
                    allowClear
                    style={{
                      width: "100%",
                    }}
                    options={createOptions(COURSE_CHANNEL_ENUM)}
                    placeholder="请选择渠道"
                  />
                </Form.Item>,
                <Form.Item noStyle name="lecturerId">
                  <Select
                    allowClear
                    showSearch
                    style={{
                      width: "100%",
                    }}
                    options={producerList}
                    fieldNames={{
                      label: "name",
                      value: "id",
                    }}
                    placeholder="请选择制作人/讲师"
                    filterOption={(input, option) =>
                      option.name?.indexOf?.(input) !== -1
                    }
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
                <Form.Item noStyle name="createTime">
                  <DatePicker.RangePicker
                    showTime
                    allowClear
                    style={{
                      width: "100%",
                    }}
                    placeholder="创建时间"
                  />
                </Form.Item>,
                <Form.Item noStyle name="updateTime">
                  <DatePicker.RangePicker
                    showTime
                    allowClear
                    style={{
                      width: "100%",
                    }}
                    placeholder="更新时间"
                  />
                </Form.Item>,
                <Form.Item noStyle name="supplierName">
                  <Input allowClear placeholder="搜索供应商、创建人" />
                </Form.Item>,
                <Form.Item noStyle name="labelNames">
                  <Input allowClear placeholder="搜索标签" />
                </Form.Item>,
                <Form.Item noStyle name="keyword">
                  <Input allowClear placeholder="搜索编码、题目" />
                </Form.Item>,
              ].filter((i) => !!i)}
              initialValues={{
                ...searchParams,
                createTime:
                  searchParams.startCreateTime && searchParams.endCreateTime
                    ? [
                        dayjs(searchParams.startCreateTime),
                        dayjs(searchParams.endCreateTime),
                      ]
                    : undefined,
                updateTime:
                  searchParams.startUpdateTime && searchParams.endUpdateTime
                    ? [
                        dayjs(searchParams.startUpdateTime),
                        dayjs(searchParams.endUpdateTime),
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
                searchParams = {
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
              ref={this.table}
              scroll={{
                x: 1000,
                y: 460,
              }}
              rowKey="id"
              columns={[
                {
                  title: "编码",
                  width: 200,
                  dataIndex: "resCode",
                  render: (_, row) => tools.textPlaceholder(row.resCode),
                },
                {
                  title: "题型",
                  width: 80,
                  ellipsis: true,
                  render: (_, row) => QUESTION_TYPE_ENUM[row.questionTypeEnum],
                },
                {
                  title: "题目",
                  width: 200,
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
                    tools.textPlaceholder(DIFFICULTY_TYPE_ENUM[row.difficulty]),
                },
                {
                  title: "类目",
                  width: 200,
                  ellipsis: true,
                  render: (_, row) =>
                    tools.textPlaceholder(row.categorizeParentName),
                },
                {
                  title: "工种",
                  width: 150,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.jobTypeName),
                },
                {
                  title: "年份",
                  width: 80,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.yearValue),
                },
                {
                  title: "区域",
                  width: 180,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.regionName),
                },
                {
                  title: "渠道",
                  width: 80,
                  ellipsis: true,
                  render: (_, row) =>
                    tools.textPlaceholder(
                      COURSE_CHANNEL_ENUM[row.courseChannelEnum],
                    ),
                },
                {
                  title: "制作方/讲师",
                  width: 150,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.lecturerName),
                },
                {
                  title: "标签",
                  width: 150,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.labelNames),
                },
                {
                  title: "供应商",
                  width: 200,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.supplierName),
                },
                {
                  title: "创建人",
                  width: 100,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.createName),
                },
                {
                  title: "创建时间",
                  width: 200,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.createTime),
                },
                {
                  title: "最近更新时间",
                  width: 200,
                  ellipsis: true,
                  render: (_, row) => tools.textPlaceholder(row.updateTime),
                },
              ].filter((i) => !!i)}
              loading={resLoading}
              dataSource={resDataSource}
              pagination={{
                total: resTotal,
                current: parseInt(pageIndex, 0),
                pageSize: parseInt(pageSize, 0),
                showTotal: (value) => `共 ${value} 条数据`,
                showQuickJumper: true,
                showSizeChanger: true,
                onChange: ($page, $size) => {
                  searchParams = {
                    pageSize: $size,
                    pageIndex: $page,
                  };
                  this.loadData();
                },
                onShowSizeChange: ($page, $size) => {
                  searchParams = {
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
          </Splitter.Panel>
        </Splitter>
      </Modal>
    );
  }
}
