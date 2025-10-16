import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import { Form, Image, Input, Select, Table } from 'antd';

import { NS_EXAM_PLAN } from '~/enumerate/namespace';

const List = AntdTableFuncControl(props => {
	const { loading, studentList, totalStudentCount } = props.examPlan;
	const table = React.useRef();
	const [form] = Form.useForm();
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
	}, []);
	return (
		<PageLayout title="考生列表">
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
						render: inchPhoto => (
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
						render: sex => (
							<>
								{[1, '1'].includes(sex) && '男'}
								{[0, '0'].includes(sex) && '女'}
							</>
						)
					},
					{
						width: 160,
						title: '身份证号',
						dataIndex: 'idCard'
					},
					{
						width: 160,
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
						render: examStatus => (
							<>
								{/** NONE未开考/START已开考/LOGIN已登录/EXAMING考试中/SUBMIT已提交/MISS缺考 */}
								{examStatus === 'NONE' && <div>未开考</div>}
								{examStatus === 'START' && (
									<div className="font-color-global-blue">已开考</div>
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
						width: 160,
						title: '参考时间',
						dataIndex: 'startTime'
					},
					{
						title: '考试结果',
						dataIndex: 'resultStatus',
						render: examStatus => (
							<>
								{/** NONE待考试/PASS合格/NOTPASS不合格 */}
								{!examStatus && '-'}
								{examStatus === 'NONE' && (
									<div className="font-color-global-orange">待考试</div>
								)}
								{examStatus === 'PASS' && (
									<div className="font-color-global-green">合格</div>
								)}
								{examStatus === 'NOTPASS' && (
									<div className="font-color-global-red">不合格</div>
								)}
							</>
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
export default Connect([NS_EXAM_PLAN], true)(List);
