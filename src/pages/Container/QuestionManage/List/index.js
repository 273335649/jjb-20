import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
	Button,
	Checkbox,
	Empty,
	Form,
	Input, message,
	Modal,
	Pagination,
	Select,
	Space,
	Spin,
	Splitter,
} from 'antd';

import { InjectContext } from '~/enumerate/context';
import { NS_QUESTION_MANAGE } from '~/enumerate/namespace';

import TestPaperCard from '../components/TestPaperCard';
import SearchTypeTree from '../components/SearchTypeTree';
import SetPaperTypeModal from '../components/SetPaperTypeModal';
import SetTestPaperModal from '../components/SetTestPaperModal';

import './index.less';
import { copyPaperAction } from '../../../../api/questionManage';

const List = AntdTableFuncControl(props => {
	const context = React.useContext(InjectContext);
	const { loading, paperList, paperTotal } = props.questionManage;
	const [form] = Form.useForm();
	const [state, setState] = React.useState({
		currentData: null,
		// 当前数据
		setTypeModal: false,
		// 分类弹窗控制
		testPaperModal: false // 弹窗控制
	});
	const [selectRows, setSelectRows] = React.useState([]);
	const [textState, setTextState] = React.useState(''); // 分类搜索数据
	const getList = params => {
		tools
			.routerParamMerge({
				...tools.routerParamQuery(),
				...params
			})
			.then(() => props.getPaperListAction(tools.routerParamQuery()));
	};
	const deleteById = ids => {
		Modal.confirm({
			title: '提示',
			content: '是否确认删除?',
			onOk: () => batchDeletePaper(ids)
		});
	};

	/**
	 * @description 控制左侧分类树弹窗关闭事件
	 * @param data 当前节点数据
	 * @param show 关闭弹窗还是显示弹窗
	 * @param isTypeAdd 是否是编辑
	 */
	const toggleTypeModal = (data, show, isTypeAdd) => {
		setState(value => ({
			...value,
			currentData: data,
			setTypeModal: show,
			isTypeAdd: isTypeAdd
		}));
	};
	const onSelectTypeTree = key => {
		getList({
			typeId: key
		});
	};
	const allSelect = checked => {
		if (checked) {
			setSelectRows(paperList);
		} else {
			setSelectRows([]);
		}
	};
	const pageObj = {
		total: paperTotal,
		showQuickJumper: true,
		showSizeChanger: true,
		showTotal: total => `共${total}条数据`,
		current: parseInt(tools.routerParamQuery().pageIndex || 1),
		pageSize: parseInt(tools.routerParamQuery().pageSize || 10),
		onChange: (pageIndex, pageSize) => {
			getList({
				pageIndex,
				pageSize
			});
			setSelectRows([]);
		}
	};
	const batchDeletePaper = ids => {
		props.deletePaperTmpAction(ids).then(resp => {
			if (resp.success) {
				getList();
				context.message.success('删除成功');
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
			title="试卷管理"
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
					新建试卷
				</Button>
			}
		>
			<div className="exam-plan-container">
				<Splitter>
					<Splitter.Panel defaultSize='18%' style={{ overflow: 'hidden' }}>
						<SearchTypeTree
							style={{width: 'calc(100% - 26px)'}}
							textState={textState}
							setTextState={setTextState}
							toggleTypeModal={(data, show, isTypeAdd) =>
								toggleTypeModal(data, show, isTypeAdd)
						  }
							onSelect={onSelectTypeTree}
						/>
					</Splitter.Panel>
					<Splitter.Panel style={{ marginLeft: '13px' }}>
						<div className="exam-plan-table-container">
					<SearchForm
						form={form}
						loading={loading}
						formLine={[
							<Form.Item
								noStyle
								name="paperTypeEnum"
							>
								<ControlWrapper.Select
									allowClear
									label="试卷类型"
									placeholder="请选择试卷类型"
								>
									<Select.Option value="THEORY">理论试卷</Select.Option>
									<Select.Option value="OPERATION">实操试卷</Select.Option>
								</ControlWrapper.Select>
							</Form.Item>,
							<Form.Item
								noStyle
								name="selectTopicTypeEnum"
							>
								<ControlWrapper.Select
									allowClear
									label="组卷方式"
									placeholder="请选择组卷方式"
								>
									<Select.Option value="FIX">固定组卷</Select.Option>
									<Select.Option value="RANDOM">随机组卷</Select.Option>
								</ControlWrapper.Select>
							</Form.Item>,
							<Form.Item
								noStyle
								name="paperName"
							>
								<Input
									allowClear
									placeholder="试卷名称查询"
								/>
							</Form.Item>
						]}
						onReset={() =>
							getList({
								paperTypeEnum: '',
								selectTopicTypeEnum: '',
								paperName: ''
							})
						}
						onFinish={values => getList(values)}
					/>
					<div className="test-paper-select-container">
						<div className="all-action-btn">
							<div className="left">
								<Checkbox
									checked={
										selectRows.length === paperList.length &&
										paperList.length !== 0
									}
									onChange={e => allSelect(e.target.checked)}
								>
									全选
								</Checkbox>
								<div>已勾选 {selectRows.length} 张试卷</div>
							</div>
							<div className="right">
								<Space>
									<Button
										ghost
										danger
										icon={<DeleteOutlined />}
										disabled={selectRows.length === 0}
										onClick={() => deleteById(selectRows.map(v => v.id))}
									>
										删除
									</Button>
								</Space>
							</div>
						</div>
						<div className="test-paper-card-items">
							<div className="test-paper-card-items-container">
								<Spin spinning={loading}>
									{paperList.length
										?
										paperList.map(item => (
											<TestPaperCard
												item={item}
												history={props.history}
												selectRows={selectRows}
												deleteById={deleteById}
												setSelectRows={setSelectRows}
												copePaper={() => {
													props.copyPaperAction({ id: item.id }).then(res => {
														if (res.success) {
															message.success('复制成功')
															getList();
														}
													})
													// setState(value => ({
													// 	...value,
													// 	currentData: item,
													// 	testPaperModal: true
													// }))
												}
												}
												showTestPaperModal={() =>
													setState(value => ({
														...value,
														currentData: item,
														testPaperModal: true
													}))
												}
											/>
										))
										: <Empty />}
								</Spin>
							</div>
						</div>
						<div
							style={{
								display: 'flex',
								padding: '10px 0',
								backgroundColor: '#fff',
								justifyContent: 'flex-end'
							}}
						>
							<Pagination {...pageObj} />
						</div>
					</div>
				</div>
					</Splitter.Panel>
				</Splitter>
			</div>
			{state.testPaperModal && (
				<SetTestPaperModal
					close={reload => {
						if (reload) {
							getList();
						}
						setState(value => ({
							...value,
							currentData: null,
							testPaperModal: false
						}));
					}}
					currentData={state.currentData}
				/>
			)}
			{state.setTypeModal && (
				<SetPaperTypeModal
					state={state}
					close={reload => {
						if (reload) {
							props.getTypeTreeAction({
								typeName: textState
							});
						}
						toggleTypeModal(null, false, '');
					}}
				/>
			)}
		</PageLayout>
	);
});
export default Connect([ NS_QUESTION_MANAGE ], true)(List);
