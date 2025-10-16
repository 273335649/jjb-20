import React from 'react';
import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Button, Form, Input, Select } from 'antd';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';

import { NS_CHEAT_REPORTING } from '~/enumerate/namespace';

const List = AntdTableFuncControl(props => {
	const { loading, cheatList, totalCount } = props.cheatReporting;
	const table = React.useRef();
	const [form] = Form.useForm();
	const getList = params => {
		tools
			.routerParamMerge({
				...tools.routerParamQuery(),
				...params
			})
			.then(() => props.getCheatListAction(tools.routerParamQuery()));
	};
	React.useEffect(() => {
		getList({
			pageIndex: 1,
			pageSize: 10
		});
	}, []);
	return (
		<PageLayout title="作弊上报">
			<SearchForm
				form={form}
				loading={loading}
				formLine={[
					<Form.Item
						noStyle
						name="searchName"
					>
						<ControlWrapper.Input
							allowClear
							label="姓名、准考证、身份证号、考试计划名称"
							placeholder="姓名、准考证、身份证号、考试计划名称查询"
						/>
					</Form.Item>,
					<Form.Item
						noStyle
						name="status"
					>
						<ControlWrapper.Select
							allowClear
							label="处理状态"
							placeholder="请选择"
						>
							<Select.Option value="PROCESSED">已处理</Select.Option>
							<Select.Option value="UNTREATED">未处理</Select.Option>
						</ControlWrapper.Select>
					</Form.Item>
				]}
				onReset={() =>
					getList({
						searchName: undefined,
						status: undefined
					})
				}
				onFinish={values => getList(values)}
			/>
			<Table
				ref={table}
				style={{
					marginTop: 16
				}}
				rowKey="id"
				scroll={{
					y: props.AXIS_Y,
					x: 1000
				}}
				loading={{
					tip: '加载中...',
					spinning: loading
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
						title: '姓名',
						dataIndex: 'name',
						width: 110,
						ellipsis: true
					},
					{
						title: '岗位',
						dataIndex: 'postCode',
						width: 110
					},
					{
						title: '准考证号',
						dataIndex: 'admissionCode',
						width: 160,
						ellipsis: true
					},
					{
						title: '身份证号',
						dataIndex: 'idCard',
						width: 160,
						ellipsis: true
					},
					{
						title: '考试计划名称',
						dataIndex: 'planName',
						width: 200,
						ellipsis: true
					},
					{
						width: 110,
						title: '处理状态',
						dataIndex: 'status',
						render: (_,{status}) => (
							<TableAction>
								{status === 'PROCESSED' && (
									<div className="font-color-global-green">已处理</div>
								)}
								{status === 'UNTREATED' && (
									<div className="font-color-global-red">未处理</div>
								)}
							</TableAction>
						)
					},
					{
						width: 120,
						title: '操作',
						fixed: 'right',
						render: (_,record) => (
							<>
								<Button
									type="link"
									onClick={() =>
										props.history.push(`detail?outCheatCollectId=${record.id}`)
									}
								>
									{record.status === 'UNTREATED' ? '处理' : '详情'}
								</Button>
							</>
						)
					}
				]}
				dataSource={cheatList}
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
		</PageLayout>
	);
});
export default Connect([NS_CHEAT_REPORTING], true)(List);
