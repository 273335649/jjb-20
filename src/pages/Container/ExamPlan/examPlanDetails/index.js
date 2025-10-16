import React from 'react';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import { Button, Col, Form, Image, Input, Modal, Row, Select, Space, Tag,message } from 'antd';

import { NS_EXAM_PLAN, NS_EXAM_PLAN_DETAILS } from '~/enumerate/namespace';
import { AddTestTakersModal, BulkImportModal } from './components';
import { DoubleLeftOutlined } from '@ant-design/icons';
import { getArrayTruthValues } from '~/enumerate/tools';
import './index.less';

const examStatusEnum = {
  EXAMING: {
    txt: '考试中',
    color: '#00b42a'
  },
  END: {
    txt: '已结束',
    color: '#fa3b3b'
  },
  TOBE_EXAM: {
    txt: '未开考',
    color: '#dcdcdc'
  },
  PAUSE: {
    txt: '暂停中',
    color: 'rgba(255, 204, 63)'
  }
};

const List = AntdTableFuncControl(props => {
  const {
    loading,
    studentList,
    totalStudentCount
  } = props.examPlan;
  const table = React.useRef();
  const [ form ] = Form.useForm();
  const [ info, setInfo ] = React.useState({});
  const [ openImport, setOpenImport ] = React.useState(false);
  const [ openAddUser, setOpenAddUser ] = React.useState(false);
  const [ showProctors, setShowProctors ] = React.useState(false); // 只有实操考试才有这个监考员信息
  const [ rowData, setRowData ] = React.useState(null);

  const getList = params => {
    tools
      .routerParamMerge({
        ...tools.routerParamQuery(),
        ...params
      })
      .then(() => props.getStudentListAction(tools.routerParamQuery()));
  };
  React.useEffect(() => {
    getList({
      pageIndex: 1,
      pageSize: 10
    });
    queryHeader()
  }, []);

  const queryHeader=()=>{
    props.getPlansInfoAction({ id: tools.routerParamQuery().planId }).then(res => {
      if (res.success) {
        setInfo(res.data);
      }
    });
  }


  /**
   * 筛选考评员显示名称
   * @param data
   * @param type
   * @return {string|string}
   */
  const showTypeName = (data, type) => {
    return (
      getArrayTruthValues(
        data.map(e => e.roleTypeEnum.includes(type) && `${e.proctorName} (${e.mobile})`)
      ).toString() || '-'
    );
  };

  return (
    <PageLayout
      previous
      title="考试计划详情"
      history={props?.history}
    >
			{
        [ 'THEORY', 'OPERATION' ].includes(info?.examType)
          ? (
            <Row
              align="top"
              style={{
                background: '#fafafa',
                borderRadius: 8,
                padding: '16px',
                margin: '16px 0',
                lineHeight: '32px',
                marginTop: '3px',
              }}
            >
						<Col span={8}>考试计划名称:{info?.planName}</Col>
						<Col span={8}>考试方式：<Tag color="green">{info?.examType === 'THEORY'
              ? '理论考试'
              : '实操考试'}</Tag></Col>
						<Col span={8}>考试岗位：{info?.postName}</Col>
						<Col span={8}>考试时间： {info?.examType === 'THEORY'
              ? '理论考试'
              : '实操考试'} {info?.examStartTime} ~ {info?.examEndTime}</Col>
						<Col span={8}>考试人数：{info?.examPerNum}</Col>
						<Col span={8}>
              考试状态：<Tag color={examStatusEnum[ info?.statusEnum ]?.color}>{examStatusEnum[ info?.statusEnum ]?.txt}</Tag>

              {
                info?.examType === 'OPERATION' && !showProctors && (
                  <div
                    style={{
                      textAlign: 'right',
                      cursor: 'pointer',
                      color: process.env.app.antd.colorPrimary
                    }}
                    onClick={()=>{
                      setShowProctors(true)
                    }}
                  >
                    <DoubleLeftOutlined
                      style={{
                        transform: 'rotate(270deg)',
                        marginLeft: 8
                      }}
                    /> 展开
                  </div>
                )
              }
            </Col>

              {
                ( info?.examType === 'OPERATION' && showProctors ) && (
                  <Col span={24} className={'OPERATION-style'}>
                    <Row>
                      <Col span={8}>监考员：{showTypeName(info?.proctors, 'PROCTOR')}</Col>
                      <Col span={8}>考评员：{showTypeName(info?.proctors, 'EXAMINER')}</Col>
                      <Col span={8}>考试考点：{info?.examPoints}</Col>
                      <Col span={8}>考试考场：{info?.examRoom
                      }</Col>
                    </Row>
                    <Row >
                        <Col span={8}>
                          签到地址：<span className={'sign-adress'}>{info?.signUrl}</span>
                          <Tag onClick={() => {navigator.clipboard.writeText(info?.signUrl);
                            message.success('地址已复制')}}
                               style={{marginLeft: '6px'}} color="blue">复制</Tag>
                        </Col>
                      <Col span={8}>
                          签到登录密钥：{info?.signSecret}
                        <Tag onClick={()=>{
                          Modal.confirm({
                            icon: '',
                            content: `刷新后旧密钥将失效，确定继续吗？`,
                            onOk: () => {
                              props.refreshSignSecret({
                                signId: info?.signId
                              }).then(res => {
                                if (res.success) {
                                  message.success('刷新成功')
                                  queryHeader()
                                }
                              })
                           }
                          })
                        }}
                             style={{marginLeft: '6px'}} color="blue">刷新</Tag>
                        </Col>
                      <Col span={8}>
                          叫号大屏地址：<span className={'sign-adress'}>{info?.signShowUrl}</span>
                          <Tag onClick={() => {navigator.clipboard.writeText(info?.signShowUrl);
                            message.success('地址已复制')}}
                               style={{marginLeft: '6px'}} color="blue">复制</Tag>
                        </Col>
                      <Col span={8}>
                          叫号大屏密钥：{info?.signShowSecret}
                        <Tag onClick={()=>{
                          Modal.confirm({
                            icon: '',
                            content: `刷新后旧密钥将失效，确定继续吗？`,
                            onOk: () => {
                              props.refreshSignShowSecret({
                                signId: info?.signId
                              }).then(res => {
                                if (res.success) {
                                  message.success('刷新成功')
                                  queryHeader()
                                }
                              })
                            }
                          })
                        }}
                             style={{marginLeft: '6px'}} color="blue">刷新</Tag>
                        </Col>
                        <Col
                          offset={8}
                          span={8}
                          style={{
                            textAlign: 'right',
                            cursor: 'pointer',
                            color: process.env.app.antd.colorPrimary
                          }}
                        >
                        <div
                          onClick={() => setShowProctors(false)}
                        >
                          <DoubleLeftOutlined
                            style={{
                              transform: 'rotate(90deg)',
                              marginLeft: 8
                            }} /> 更多
                        </div>
                      </Col>
                      </Row>
                  </Col>
                )
              }
            </Row>
          )
          : (
            <Row
              align="top"
              style={{
                background: '#fafafa',
                borderRadius: 8,
                padding: '16px',
                margin: '16px 0',
                lineHeight: '22px'
              }}
            >
							<Col span={24}>考试计划名称:{info?.planName}</Col>
							<Col span={24}>考试方式：<Tag color="green">理论考试+实操考试</Tag></Col>
							<Col span={24}>考试岗位：{info?.postName}</Col>
							{/*<Col span={24}>考试时间：<Tag>理论考试 2024年11月21日17:53:02 - 2024年11月21日17:53:05</Tag> <Tag>实操考试 2024年11月21日17:53:02 - 2024年11月21日17:53:05</Tag></Col>*/}
              <Col span={24}>考试时间：<Tag>{info?.examStartTime} ~ {info?.examEndTime}</Tag></Col>
							<Col span={24}>考试人数：{info?.examPerNum}</Col>
							<Col span={24}>考试状态：<Tag color={examStatusEnum[ info?.statusEnum ]?.color}>{examStatusEnum[ info?.statusEnum ]?.txt}</Tag></Col>
						</Row>
          )
      }

      <Row
        align="middle"
        justify="space-between"
        style={{
          //background: '#f1f1f2',
          height: 50,
          padding: '0 16px',
          margin: '16px 0'
        }}
      >
				<Col><strong>考生列表</strong> </Col>
				<Col>
          <Space>
            <Button onClick={() => setOpenImport(true)}>
              批量导入
            </Button>
            <Button
              type="primary"
              onClick={() => setOpenAddUser(true)}
            >
              添加考生
            </Button>
          </Space>
				</Col>
			</Row>

      {
        openImport && (
          <BulkImportModal
            onCancel={() => {
              setOpenImport(false);
              getList();
            }}
          />
        )
      }
      {
        openAddUser && (
          <AddTestTakersModal
            rowData={rowData}
            onCancel={() => {
              setOpenAddUser(false);
              setRowData(null);
              getList();
            }}
          />
        )
      }

      <SearchForm
        form={form}
        loading={loading}
        formLine={[
          <Form.Item
            noStyle
            name="examStatus"
          >
						<ControlWrapper.Select
              allowClear
              label="考试状态"
              placeholder="请选择考试状态"
            >
							{/** NONE未开考/START已开考/LOGIN已登录/EXAMING考试中/SUBMIT已提交/MISS缺考 */}
              <Select.Option value="NONE">未开考</Select.Option>
							<Select.Option value="START">已开考</Select.Option>
							<Select.Option value="LOGIN">已登录</Select.Option>
							<Select.Option value="EXAMING">考试中</Select.Option>
							<Select.Option value="SUBMIT">已提交</Select.Option>
							<Select.Option value="MISS">缺考</Select.Option>
              <Select.Option value="MAKEUP">待补考</Select.Option>
						</ControlWrapper.Select>
					</Form.Item>,
          <Form.Item
            noStyle
            name="resultStatus"
          >
						<ControlWrapper.Select
              allowClear
              label="考试结果"
              placeholder="请选择考试结果"
            >
							<Select.Option value="NONE">待考试</Select.Option>
							<Select.Option value="PASS">合格</Select.Option>
							<Select.Option value="NOTPASS">不合格</Select.Option>
						</ControlWrapper.Select>
					</Form.Item>,
          <Form.Item
            noStyle
            name="name"
          >
						<Input
              allowClear
              placeholder="输入姓名、身份证号、准考证号、手机号查询"
            />
					</Form.Item>
        ]}
        onReset={() =>
          getList({
            name: '',
            examStatus: '',
            resultStatus: ''
          })
        }
        onFinish={values => getList(values)}
      />
			<Table
        ref={table}
        style={{
          marginTop: 16
        }}
        scroll={{
          y: props.AXIS_Y,
          x: 1000
        }}
        columns={[
          {
            width: 60,
            title: '序号',
            render: (_, values, index) => {
              const page = parseInt(tools.routerParamQuery().pageIndex || 1);
              const size = parseInt(tools.routerParamQuery().pageSize || 10);
              return (page - 1) * size + index + 1;
            }
          },
          {
            width: 120,
            title: '姓名',
            dataIndex: 'name'
          },
          {
            width: 75,
            title: '寸照',
            dataIndex: 'inchPhoto',
            render: (_,{inchPhoto}) => (
              <Image
                alt=""
                src={inchPhoto}
                width={50}
              />
            )
          },
          {
            width: 60,
            title: '性别',
            dataIndex: 'sex',
            render: (_,{sex}) => (
              <>
								{[ 1, '1' ].includes(sex) && '男'}
                {[ 0, '0' ].includes(sex) && '女'}
							</>
            )
          },
          {
            width: 300,
            title: '身份证号',
            dataIndex: 'idCard'
          },
          {
            width: 300,
            title: '准考证号',
            dataIndex: 'admissionCode'
          },
          {
            width: 160,
            title: '手机号',
            dataIndex: 'phone'
          },
          {
            width: 160,
            title: '考试状态',
            dataIndex: 'examStatus',
            render: (_,{examStatus}) => (
              <>
								{/** NONE未开考/START已开考/LOGIN已登录/EXAMING考试中/SUBMIT已提交/MISS缺考 */}
                {examStatus === 'NONE' && <div>未开考</div>}
                {examStatus === 'START' && (
                  <div className="font-color-global-blue">已开考</div>
                )}
                {examStatus === 'MAKEUP' && (
                  <div className="font-color-global-orange">待补考</div>
                )}
                {examStatus === 'LOGIN' && (
                  <div className="font-color-global-blue">已登录</div>
                )}
                {examStatus === 'EXAMING' && (
                  <div className="font-color-global-orange">考试中</div>
                )}
                {examStatus === 'SUBMIT' && (
                  <div className="font-color-global-green">已提交</div>
                )}
                {examStatus === 'MISS' && (
                  <div className="font-color-global-red">缺考</div>
                )}
							</>
            )
          },
          {
            width: 300,
            title: '参考时间',
            dataIndex: 'startTime'
          },
          {
            title: '考试结果',
            dataIndex: 'resultStatus',
            render: (_,{resultStatus}) => (
              <>
								{/** NONE待考试/PASS合格/NOTPASS不合格 */}
                {!resultStatus && '-'}
                {resultStatus === 'NONE' && (
                  <div className="font-color-global-orange">待考试</div>
                )}
                {resultStatus === 'PASS' && (
                  <div className="font-color-global-green">合格</div>
                )}
                {resultStatus === 'NOTPASS' && (
                  <div className="font-color-global-red">不合格</div>
                )}
							</>
            )
          },
          {
            width: 150,
            title: '操作',
            fixed: 'right',
            render: (_,record) => (
              <TableAction>
                <Button
                  disabled={info?.statusEnum !== 'TOBE_EXAM'}
                  style={{ paddingLeft: 0 }}
                  type="link"
                  onClick={() => {
                    setRowData(record);
                    setOpenAddUser(true);
                  }}
                >
                  编辑
                </Button>
                <Button
                  disabled={info?.statusEnum !== 'TOBE_EXAM'}
                  type="link"
                  onClick={() => Modal.confirm({
                    icon: '',
                    okText: '确认',
                    cancelText: '取消',
                    content: `是否确认删除？`,
                    onOk: () => props.deleteStudentAction({ id: record.id }).then(res => {
                      if (res.success) {
                        message.success('删除成功');
                        getList();
                      }
                    })
                  })}
                >
                  删除
                </Button>
              </TableAction>
            )
          }
        ]}
        dataSource={studentList}
        pagination={{
          total: totalStudentCount,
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
		</PageLayout>
  );
});
export default Connect([ NS_EXAM_PLAN, NS_EXAM_PLAN_DETAILS ], true)(List);
