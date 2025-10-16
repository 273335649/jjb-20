import React from 'react';
import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal } from 'antd';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import ControlWrapper from '@cqsjjb/jjb-react-admin-component/ControlWrapper';

import { InjectContext } from '~/enumerate/context';
import { NS_POST_MANAGE } from '~/enumerate/namespace';
import SetPostModal from '../components/SetPostModal';

const List = AntdTableFuncControl(props => {
	const context = React.useContext(InjectContext);
	const { loading, postTree } = props.postManage;
	const table = React.useRef();
	const [form] = Form.useForm();
	const [state, setState] = React.useState({
		addType: '',
		//  添加下级会带当前id  没得说明就是添加最高级
		currentData: null,
		// 当前数据
		showSetModal: false // 弹窗控制
	});
	React.useEffect(() => {
		getList();
	}, []);
	const getList = params => {
		props.getPostTreeAction(params);
	};
	const onSetModal = (values, id = '') => {
		setState({
			addType: id,
			currentData: values,
			showSetModal: true
		});
	};
	const deleteById = id => {
		Modal.confirm({
			title: '提示',
			content: '是否确认删除?',
			okButtonProps: {
				loading
			},
			onOk: () =>
				props
					.deletePostAction({
						id
					})
					.then(resp => {
						if (resp.success) {
							context.message.success('删除成功');
							getList();
						}
					})
		});
	};
	const search = values => {
		tools.routerParamMerge(values).then(() => getList(values));
	};
	const reset = () => {
		tools
			.routerParamMerge({
				keyWords: ''
			})
			.then(() => getList(tools.routerParamQuery()));
	};
	return (
		<PageLayout
			title="岗位管理"
			extra={
				<Button
					type="primary"
					icon={<PlusOutlined />}
					loading={loading}
					onClick={() => onSetModal(null, '')}
				>
					新增属性
				</Button>
			}
		>
			<SearchForm
				form={form}
				loading={loading}
				formLine={[
					<Form.Item
						name="keyWords"
						style={{
							marginBottom: 16
						}}
					>
						<ControlWrapper.Input
							allowClear
							label='属性名称、属性编码'
							placeholder="属性名称、属性编码查询"
						/>
					</Form.Item>
				]}
				onReset={() => reset()}
				onFinish={values => search(values)}
			/>
			<Table
				ref={table}
				rowKey="id"
				loading={{
					spinning: loading,
					tip: '加载岗位列表中...'
				}}
				columns={[
					{
						title: '属性名称',
						dataIndex: 'postName'
					},
					{
						title: '分类级别',
						dataIndex: 'postLevel'
					},
					{
						title: '属性编码',
						dataIndex: 'postCode'
					},
					{
						title: '创建时间',
						dataIndex: 'createTime'
					},
					{
						title: '操作',
						render: (_,record) => (
							<TableAction>
								<Button
									type="link"
									onClick={() => onSetModal(null, record.id)}
								>
									添加下级
								</Button>
								<Button
									type="link"
									onClick={() => onSetModal(record)}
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
				pagination={false}
				dataSource={postTree}
			/>
			{state.showSetModal && (
				<SetPostModal
					close={reload => {
						if (reload) {
							getList();
						}
						setState({
							addType: '',
							currentData: null,
							showSetModal: false
						});
					}}
					addType={state.addType}
					currentData={state.currentData}
				/>
			)}
		</PageLayout>
	);
});
export default Connect([NS_POST_MANAGE], true)(List);
