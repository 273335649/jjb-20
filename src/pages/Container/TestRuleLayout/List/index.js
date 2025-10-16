import React from 'react';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { PlusOutlined } from '@ant-design/icons';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';
import { Button, Form, Modal, Select, Switch } from 'antd';

import TreeSearch from '~/components/TreeSearch';

import { InjectContext } from '~/enumerate/context';
import { NS_TEST_RULE_LAYOUT } from '~/enumerate/namespace';

import AddRuleModal from '../components/AddRuleModal';

import './index.less';

const List = AntdTableFuncControl(props => {
  const context = React.useContext(InjectContext);
  const {
    loading,
    totalCount,
    testRuleList
  } = props.testRuleLayout;
  const table = React.useRef();
  const [ form ] = Form.useForm();
  const [ state, setState ] = React.useState({
    currentData: null,
    // 当前数据
    showSetModal: false // 弹窗控制
  });
  const getList = params => {
    tools
      .routerParamMerge({
        ...tools.routerParamQuery(),
        ...params
      })
      .then(() => props.getExamRuleListAction(tools.routerParamQuery()));
  };
  const onSetModal = values => {
    setState({
      currentData: values,
      showSetModal: true
    });
  };
  const deleteById = id => {
    Modal.confirm({
      title: '提示',
      content: '是否确认删除?',
      onOk: () => {
        props
          .deleteExamlayoutsAction({
            id
          })
          .then(resp => {
            if (resp.success) {
              context.message.success('删除成功');
              getList();
            }
          });
      }
    });
  };
  const changeStatus = record => {
    props
      .statusExamlayoutsAction({
        id: record.id,
        version: record.version,
        statusEnum: record.statusEnum === 'TRUE'
          ? 'FALSE'
          : 'TRUE'
      })
      .then(resp => {
        if (resp.success) {
          context.message.success('修改状态成功');
          getList();
        }
      });
  };
  React.useEffect(() => {
    getList({
      pageIndex: 1,
      pageSize: 10
    });
  }, []);
  return (
    <PageLayout
      title="考试规则编排"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => onSetModal(null)}
        >
					新增
				</Button>
      }
    >
			<div className="exam-plan-container">
				<TreeSearch
          onSelect={key =>
            getList({
              postCode: key || ''
            })
          }
        />
				<div className="exam-plan-table-container">
					<SearchForm
            form={form}
            loading={loading}
            formLine={[
              <Form.Item
                noStyle
                name="statusEnum"
              >
								<ControlWrapper.Select
                  allowClear
                  label="状态"
                  placeholder="请选择"
                >
									<Select.Option value="TRUE">启用</Select.Option>
									<Select.Option value="FALSE">禁用</Select.Option>
								</ControlWrapper.Select>
							</Form.Item>,
              <Form.Item
                noStyle
                name="keyword"
              >
								<ControlWrapper.Input
                  allowClear
                  label="名称、编码"
                  placeholder="规则名称、编码查询"
                />
							</Form.Item>
            ]}
            onReset={() =>
              getList({
                statusEnum: undefined,
                keyword: undefined
              })
            }
            onFinish={values => getList(values)}
          />
					<div className="table-container-content">
						<Table
              ref={table}
              rowKey="id"
              loading={{
                spinning: loading,
                tip: '加载中...'
              }}
              columns={[
                {
                  width: 60,
                  title: '序号',
                  render: (_, values, index) => {
                    const page = parseInt(
                      tools.routerParamQuery().pageIndex || 1
                    );
                    const size = parseInt(
                      tools.routerParamQuery().pageSize || 10
                    );
                    return (page - 1) * size + index + 1;
                  }
                },
                {
                  title: '考试方式',
                  dataIndex: 'examType',
                  width: 120,
                  render: (_,{examType}) => (
                    <>
											{examType === 'OPERATION,THEORY' && (
                        <div className="font-color-global-blue">理论/实操</div>
                      )}
                      {examType === 'THEORY,OPERATION' && (
                        <div className="font-color-global-blue">理论/实操</div>
                      )}
                      {examType === 'THEORY' && (
                        <div className="font-color-global-blue">理论</div>
                      )}
                      {examType === 'OPERATION' && (
                        <div className="font-color-global-orange">实操</div>
                      )}
										</>
                  )
                },
                {
                  title: '规则名称',
                  dataIndex: 'layoutName',
                  width: 180,
                  ellipsis: true
                },
                {
                  title: '规则编码',
                  dataIndex: 'layoutCode',
                  width: 180,
                  ellipsis: true
                },
                {
                  title: '创建时间',
                  dataIndex: 'createTime',
                  width: 180,
                  ellipsis: true
                },
                {
                  title: '状态',
                  width: 180,
                  render: (_,record) => (
                    <Switch
                      checked={record.statusEnum === 'TRUE'}
                      onClick={() => changeStatus(record)}
                    />
                  )
                },
                {
                  title: '操作',
                  fixed: 'right',
                  width: 300,
                  render: (_,record) => (
                    <TableAction>
											<Button
                        type="link"
                        onClick={() =>
                          props.history.push(`./setRule?id=${record.id}`)
                        }
                      >
												规则配置
											</Button>
											<Button
                        type="link"
                        onClick={() =>
                          setState({
                            currentData: record,
                            showSetModal: true
                          })
                        }
                      >
												编辑
											</Button>
											<Button
                        type="link"
                        onClick={() => deleteById(record.id)}
                      >
												删除
											</Button>
										</TableAction>
                  )
                }
              ]}
              dataSource={testRuleList}
              pagination={{
                total: totalCount,
                showQuickJumper: true,
                showSizeChanger: true,
                showTotal: total => `共${total}条数据`,
                current: parseInt(tools.routerParamQuery().pageIndex || 1),
                pageSize: parseInt(tools.routerParamQuery().pageSize || 10),
                onChange: (pageIndex, pageSize) =>
                  getList({
                    pageIndex,
                    pageSize
                  })
              }}
            />
					</div>
				</div>
			</div>
      {state.showSetModal && (
        <AddRuleModal
          close={reload => {
            if (reload) {
              getList();
            }
            setState({
              currentData: null,
              showSetModal: false
            });
          }}
          currentData={state.currentData}
        />
      )}
		</PageLayout>
  );
});
export default Connect([ NS_TEST_RULE_LAYOUT ], true)(List);
