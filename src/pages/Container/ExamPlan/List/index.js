import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import { Button, Form, Input, Modal, Select, Space, message, Splitter } from 'antd';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';
import { InjectContext } from '~/enumerate/context';
import TreeSearch from '~/components/TreeSearch';

import { NS_EXAM_PLAN } from '~/enumerate/namespace';

import './index.less';
import { PlusOutlined } from '@ant-design/icons';
import { AddExamPlanModal } from './components';

const List = AntdTableFuncControl(props => {
  const context = React.useContext(InjectContext);

  const {
    loading,
    totalCount,
    examPlanList,
  } = props.examPlan;
  const {motifyStatus}=props;
  const table = React.useRef();
  const [ form ] = Form.useForm();

  const [ state, setState ] = React.useState({
    testPaperModal: false, // 新增模态框
    rowData: null
  });

  const getList = params => {
    tools
      .routerParamMerge({
        ...tools.routerParamQuery(),
        ...params
      })
      .then(() => props.getPostTreeAction(tools.routerParamQuery()));
  };
  React.useEffect(() => {
    getList({
      pageIndex: 1,
      pageSize: 10
    });
  }, []);

  /**
   * 开始考试
   * @param data
   */
  const onStartTheExam = (data)=>{
    context.modal.confirm({
      title: '确认开启考试',
      content: `您确认要开启考试【${data.planName}】吗？`,
      okText:'确认',
      cancelText:'取消',
      onOk:  () => {
        motifyStatus({
          id: data.id,
          status: 'ENABLE'
        }).then(res=>{
          if(res.success === true){
            message.success('开启考试成功')
            getList()
          }else{
            message.error(res.message)
          }
        })
      }
    });
  }

  /**暂停考试
   * @param data
   */
  const onStopStartTheExam = (data)=>{
    context.modal.confirm({
      title: '确认暂停考试',
      width:750,
      content: (<>
        <div>您确认要暂停考试【{data.planName}】吗?</div>
        <div>暂停后将不可进行答题、考评等操作；但进行中学员可继续完成考试。</div>
      </>),
      okText:'确认',
      cancelText:'取消',
      onOk:  () => {
        motifyStatus({
          id: data.id,
          status: 'DISABLE'
        }).then(res=>{
          if(res.success === true){
            message.success('暂停考试成功')
            getList()
          }else{
            message.error(res.message)
          }
        })
      }
    });
  }

  /**
   * 恢复考试
   * @param data
   */
  const onRestoreStartTheExam = (data)=>{
    context.modal.confirm({
      title: '确认恢复考试',
      width:750,
      content: `您确认要恢复考试【${data.planName}】吗？恢复后考生可以继续答题`,
      okText:'确认',
      cancelText:'取消',
      onOk:  () => {
        motifyStatus({
          id: data.id,
          status: 'ENABLE'
        }).then(res=>{
          if(res.success === true){
            message.success('恢复考试成功')
            getList()
          }else{
            message.error(res.message)
          }
        })
      }
    });
  }

  /**
   * 结束考试
   * @param data
   */
  const onEndStartTheExam = data=>{
    context.modal.confirm({
      title: '确认结束考试',
      width:750,
      content: `您确认要结束考试【${data.planName}】吗？结束后考生将无法继续答题，并生成考试结果`,
      okText:'确认',
      cancelText:'取消',
      onOk:  () => {
        motifyStatus({
          id: data.id,
          status: 'END'
        }).then(res=>{
          if(res.success === true){
            message.success('结束考试成功')
            getList()
          }else{
            message.error(res.message)
          }
        })
      }
    });
  }
  return (
    <PageLayout
      title="考试计划"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() =>
            setState(value => ({
              ...value,
              testPaperModal: true
            }))
          }
        >
					新建
				</Button>
      }
    >
			<div className="exam-plan-container">
        <Splitter>
          <Splitter.Panel defaultSize='18%' style={{ overflow: 'hidden' }}>
            <TreeSearch
              style={{width: 'calc(100% - 26px)'}}
              onSelect={key =>
                getList({
                  postCode: key || ''
                })
            }
            />
          </Splitter.Panel>
          <Splitter.Panel style={{ marginLeft: '13px' }}>
            <div className="exam-plan-table-container">
					<SearchForm
            form={form}
            formLine={[
              <Form.Item
                noStyle
                name="examTypes"
              >
								<ControlWrapper.Select
                  allowClear
                  label="考试方式"
                  placeholder="请选择考试方式"
                >
									<Select.Option value="THEORY">理论</Select.Option>
									<Select.Option value="OPERATION">实操</Select.Option>
								</ControlWrapper.Select>
							</Form.Item>,
              <Form.Item
                noStyle
                name="statusEnum"
              >
								<ControlWrapper.Select
                  allowClear
                  label="考试状态"
                  placeholder="请选择考试状态"
                >
									<Select.Option value="END">已结束</Select.Option>
									<Select.Option value="GOING">考试中</Select.Option>
									<Select.Option value="TOBE_EXAM">未开考</Select.Option>
								</ControlWrapper.Select>
							</Form.Item>,
              <Form.Item
                noStyle
                name="planName"
              >
								<Input
                  allowClear
                  placeholder="考试计划名称查询"
                />
							</Form.Item>
            ]}
            onReset={() =>
              getList({
                examTypes: '',
                planName: '',
                examStatus: '',
                statusEnum: ''
              })
            }
            onFinish={values => getList(values)}
          />
					<div className="table-container-content">
						<Table
              ref={table}
              rowKey="id"
              scroll={{
                x: 1000,
                y: props.AXIS_Y
              }}
              loading={{
                spinning: loading,
                tip: '考试计划列表加载中...'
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
                  width: 180,
                  ellipsis: true,
                  title: '考试计划名称',
                  dataIndex: 'planName'
                },
                {
                  width: 120,
                  title: '考试方式',
                  dataIndex: 'examType',
                  render: (node, {examType}) => (
                    <>
											{examType === 'THEORY' && '理论'}
                      {examType === 'OPERATION' && '实操'}
                      {examType === 'THEORY,OPERATION' && '理论/实操'}
                      {examType === 'OPERATION,THEORY' && '理论/实操'}
										</>
                  )
                },
                {
                  width: 180,
                  ellipsis: true,
                  title: '考试岗位',
                  dataIndex: 'postName'
                },
                {
                  width: 200,
                  ellipsis: true,
                  title: '考试时间',
                  render: (node,{
                    examStartTime,
                    examEndTime
                  }) => (
                    <>
											<div>{examStartTime}</div>
											<div>{examEndTime}</div>
										</>
                  )
                },
                {
                  width: 120,
                  title: '考试规则',
                  dataIndex: 'examRuleStatusEnum',
                  render: (node, {examRuleStatusEnum}) => (
                    <>
											{examRuleStatusEnum === 'TRUE' && (
                        <div className="tag-global-blue">已设置</div>
                      )}
                      {examRuleStatusEnum === 'FALSE' && (
                        <div className="tag-global-orange">未设置</div>
                      )}
										</>
                  )
                },
                {
                  width: 120,
                  title: '考试人数',
                  dataIndex: 'examPerNum'
                },
                {
                  width: 120,
                  title: '考试状态',
                  dataIndex: 'statusEnum',
                  render: (node, {statusEnum}) => {
                    return (
                      <>
                      {statusEnum === 'END' && (
                        <div className="font-color-global-red">已结束</div>
                      )}
                        {/*{statusEnum === 'GOING' && (*/}
                        {/*  <div className="font-color-global-orange">考试中</div>*/}
                        {/*)}*/}
                        {statusEnum === 'TOBE_EXAM' && (
                          <div className="font-color-global-orange">未开考</div>
                        )}
                        {statusEnum === 'EXAMING' && (
                          <div className="font-color-global-orange">考试中</div>
                        )}
                        {
                          statusEnum === 'PAUSE' && (
                            <div className="font-color-global-orange">暂停中</div>
                          )
                        }
										</>
                    )
                  }
                },
                {
                  width: 200,
                  title: '操作',
                  fixed: 'right',
                  render: (_,record) => {
                    const startExamEnumFlag= record.startExamEnum === 'OPERATION';
                    const EXAMINGFlag= record.statusEnum === 'EXAMING';
                    return (
                      <TableAction>
                      {EXAMINGFlag&&startExamEnumFlag &&record.enableEnum==='NONE'&& <a onClick={() => onStartTheExam(record)}>开启考试</a>}
                        {EXAMINGFlag&&startExamEnumFlag &&record.enableEnum==='ENABLE'&&<a onClick={() => onStopStartTheExam(record)}>暂停考试</a>}
                        {record.statusEnum === 'PAUSE'&&startExamEnumFlag &&record.enableEnum==='DISABLE'&&<a onClick={() => onRestoreStartTheExam(record)}>恢复考试</a>}
                        {['EXAMING', 'PAUSE'].includes(record.statusEnum)&&record.endExamEnum==='OPERATION'&&<a onClick={() => onEndStartTheExam(record)}>结束考试</a>}
                        <a
                          type="link"
                          style={{ paddingLeft: 0 }}
                          onClick={() =>
                            // props.history.push(`studentList?planId=${record.id}`)
                            props.history.push(`examPlanDetails?planId=${record.id}`)
                          }
                        >
												详情
											</a>
                        {
                          record.statusEnum === 'TOBE_EXAM' &&
                          (
                            <>
                            <a

                              onClick={() =>
                                setState(value => (
                                  {
                                    ...value,
                                    rowData: record,
                                    testPaperModal: true
                                  }
                                ))
                              }
                            >
												      编辑
                            </a>
                              <a

                                onClick={() => Modal.confirm({
                                  icon: '',
                                  okText: '确认',
                                  cancelText: '取消',
                                  content: `是否确认删除？`,
                                  onOk: () => props.deletePlanAction({ id: record.id }).then(res => {
                                    if (res.success) {
                                      message.success('删除成功');
                                      getList();
                                    }
                                  })
                                })}
                              >
                              删除
                            </a>
                          </>
                          )
                        }
                    </TableAction>
                    )
                  }
                }
              ]}
              dataSource={examPlanList}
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
          </Splitter.Panel>
        </Splitter>
			</div>
      {
        state.testPaperModal && (
          <AddExamPlanModal
            rowData={state.rowData}
            onCancel={() => {
              setState(value => ({
                ...value,
                testPaperModal: false,
                rowData: null
              }));
              getList();
            }}
          />
        )
      }

		</PageLayout>
  );
});
export default Connect([ NS_EXAM_PLAN ], true)(List);
