import React from 'react';
import dayjs from 'dayjs';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import QuestionModal from '../components/QuestionModal';
import {
	Button,
	Checkbox,
	Divider,
	Form,
	Input,
	InputNumber,
	Modal,
	Radio,
	Space,
	Table,
	Tabs,
	Tooltip
} from 'antd';
import {
	UpOutlined,
	DownOutlined,
	EditOutlined,
	SaveOutlined,
	PlusOutlined,
	DeleteOutlined,
	UpCircleOutlined,
	DownCircleOutlined,
	QuestionCircleOutlined
} from '@ant-design/icons';

import { InjectContext } from '~/enumerate/context';
import { NS_QUESTION_MANAGE } from '~/enumerate/namespace';

import BatchSetScoreModal from '../components/BatchSetScoreModal';
import RandomQuestionModal from '../components/RandomQuestionModal';

import './index.less'

// 大题添加进去的初始化数据
const bigQuestionInitData = {
	sort: 0,
	paperId: 0,
	teamInfo: '',
	teamTitle: '',
	totalScore: 0,
	questionNum: 0,
	mmSelectEnum: '',
	questionJson: '',
	teamExamInfo: '',
	infoStatusEnum: '',
	randomRuleJson: '',
	teamExamInfoEnum: '',
	optionRandomEnum: '',
	questionRandomEnum: ''
};
const randomSmallQuestionInit = {
	eachScore: 0,
	// 每题分数
	labelIds: undefined,
	// 标签
	extractionEasyNum: 0,
	// 简单题
	extractionHardNum: 0,
	// 难题
	extractionTotalNum: 0,
	// 共多少题
	extractionMiddleNum: 0,
	// 中等题
	bizTypeEnum: undefined,
	// 题库类型
	sourceCategoryId: undefined,
	// 题库id
	questionTypeEnum: undefined,
	// 题型
	difficultyCondition: 'FALSE' // 抽题难度
};

// 创建试题页面
const CreateTeatPaper = props => {
	const [form] = Form.useForm();
	const id = tools.routerParamQuery().id;
	const context = React.useContext(InjectContext);
	const testType = tools.routerParamQuery().testType;
	const [type, setType] = React.useState(1); // 组卷方式 1 固定 2 随机
	const [bigQuestionList, setBigQuestionList] = React.useState([]);
	const [questionModal, setQuestionModal] = React.useState(null);
	const [showQuestionModal, setShowQuestionModal] = React.useState(null); // 当前操作的大题对象
	const [randomModal, setRandomModal] = React.useState('');
	const [batchSetScoreModal, setBatchSetScoreModal] = React.useState(false);
	const { loading, papersDetail } = props.questionManage;
	console.log(bigQuestionList, 'bigQuestionList');
	React.useEffect(() => {
		props
			.papersDetailAction({
				id
			})
			.then(resp => {
				if (resp.success) {
					setType(resp.data?.selectTopicTypeEnum === 'RANDOM' ? 2 : 1);
					form.setFieldsValue(resp.data);
					props
						.questionTeamAction({
							paperId: id
						})
						.then(resp2 => {
							if (resp.data?.selectTopicTypeEnum === 'RANDOM') {
								setBigQuestionList(list => {
									const newArr = [];
									resp2.data.forEach(v => {
										if (v.randomRuleJson) {
											newArr.push({
												...v,
												key: v.key || v.id,
												randomRuleJson: jsonChange(
													jsonChange(v.randomRuleJson, 'toData').map(
														(v2, index) => ({
															...v2,
															id: v2.id || `${v.id}-${index}`
														})
													),
													'toJson'
												)
											});
										} else {
											newArr.push({
												...v,
												key: v.key || v.id
											});
										}
									});
									return newArr;
								});
							} else {
								setBigQuestionList(
									resp2.data.map(v => ({
										...v,
										key: v.key || v.id
									}))
								);
							}
							resp2.data.forEach(v => {
								const obj = {};
								obj[`${v.id}-title`] = v.teamTitle;
								obj[`${v.id}-desc`] = v.teamInfo;
								obj[`${v.id}-teamExamInfo`] = v.teamExamInfo;
								form.setFieldsValue(obj);
							});
						});
				}
			});
	}, []);

	/**
	 * @description 将集合转换成JSON或者将JSON转换成集合
	 * @param data 数据
	 * @param type toJson = 转json toData = 转数组
	 * @returns {*[]|any|string}
	 */
	const jsonChange = (data, type) => {
		if (data && type === 'toJson') {
			return JSON.stringify(data);
		}
		if (data && type === 'toData') {
			return JSON.parse(data);
		}
		if (!data && type === 'toJson') {
			return '[]';
		}
		if (!data && type === 'toData') {
			return [];
		}
	};
	const handleAllOption = list => {
		let newArr = [];
		let flagIndex = null;
		list.forEach((v, index) => {
			v.options.forEach(v2 => {
				newArr.push({
					...v2,
					itemIndex: index,
					options: flagIndex === index ? [] : v.options,
					optionItem: v.optionItem
				});
				flagIndex = index;
			});
		});
		return newArr;
	};

	// 添加小题的事件
	const addSmallQuestion = selectList => {
		setShowQuestionModal(value => {
			const newQuestionJson = [
				...jsonChange(value.questionJson, 'toData'),
				...selectList
			];
			const newBigQuestionData = {
				...value,
				questionJson: jsonChange(newQuestionJson, 'toJson')
			};
			setBigQuestionList(list => {
				const changeDataIndex = list.findIndex(v => v.key === value.key);
				if (changeDataIndex === -1) {
					return [...list, ...newBigQuestionData].map((v, index) => ({
						// 添加小题成功 会自动添加排序等一系列数据
						...v,
						sort: index + 1,
						showDesc: !!v.showDesc // 控制解析详情展开或收起状态
					}));
				} else {
					const newQuestionList = list;
					newQuestionList[changeDataIndex] = newBigQuestionData;
					return newQuestionList.map((v, index) => ({
						// 添加小题成功 会自动添加排序等一系列数据
						...v,
						sort: index + 1,
						showDesc: !!v.showDesc // 控制解析详情展开或收起状态
					}));
				}
			});
			return null; // 这里不返回当前数据是直接关闭弹窗
		});
	};

	// 实操添加事件
	const scAdd = selectList => {
		setBigQuestionList([
			{
				...bigQuestionInitData,
				totalScore: bigTotalScore(selectList),
				questionJson: type === 1 ? jsonChange(selectList, 'toJson') : '[]',
				key: `${dayjs().valueOf()}`
			}
		]);
		setShowQuestionModal(null);
	};


	// 新增大题
	const addBigQuestion = () => {
		setBigQuestionList(list => [
			...list,
			{
				...bigQuestionInitData,
				key: `${dayjs().valueOf()}` // 仅前端使用的唯一标识
			}
		]);
	};

	/**
	 * @description 操作一个大题的数据
	 * @param handleType up: 上移  down: 下移  delete: 删除  edit: 修改
	 * @param key 大题key
	 * @param newData 编辑产生的新数据
	 */
	const handleBigQuestion = (handleType, key, newData) => {
		if (handleType === 'edit') {
			// 大题总分
			const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
			const totalScore = jsonChange(newData[jsonStr], 'toData')
				.map(v => parseInt(v.totalScore))
				.filter(v => !!v)
				.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
			setBigQuestionList(list =>
				list.map(v => {
					if (v.key === key) {
						return {
							...newData,
							totalScore
						};
					} else {
						return v;
					}
				})
			);
		}
		if (handleType === 'delete') {
			const currentBig = bigQuestionList.find(v => v.key === key);
			const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
			if (jsonChange(currentBig[jsonStr], 'toData').length > 0) {
				Modal.confirm({
					title: '提示',
					content: '该大题下面已存在小题，是否确定删除？',
					onOk: () =>
						setBigQuestionList(list => list.filter(v => v.key !== key))
				});
			} else {
				setBigQuestionList(list => list.filter(v => v.key !== key));
			}
		}
		if (handleType === 'up') {
			if (bigQuestionList[0]?.key === key) {
				return context.message.error('大题已经在最前面');
			} else {
				setBigQuestionList(list => {
					const newBigQuestion = list;
					const currentIndex = list.findIndex(v => v.key === key); // 移动前所在索引
					const targetIndex = list.findIndex(v => v.key === key) - 1; // 目标索引
					newBigQuestion[currentIndex] = newBigQuestion[targetIndex];
					newBigQuestion[targetIndex] = newData;
					return [...newBigQuestion];
				});
			}
		}
		if (handleType === 'down') {
			if (bigQuestionList[bigQuestionList.length - 1]?.key === key) {
				return context.message.error('大题已经在最后面');
			} else {
				setBigQuestionList(list => {
					const newBigQuestion = list;
					const currentIndex = list.findIndex(v => v.key === key); // 移动前所在索引
					const targetIndex = list.findIndex(v => v.key === key) + 1; // 目标索引
					newBigQuestion[currentIndex] = newBigQuestion[targetIndex];
					newBigQuestion[targetIndex] = newData;
					return [...newBigQuestion];
				});
			}
		}
	};

	/**
	 * @description 操作一个小题的数据
	 * @param handleType up: 上移  down: 下移  delete: 删除  edit: 修改
	 * @param key 大题key
	 * @param id 小题id
	 * @param newData 编辑产生的新数据
	 */
	const handleSmallQuestion = (handleType, key, id, newData) => {
		console.log(handleType, key, id);
		const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
		const currentBigQuestion = bigQuestionList.find(
			v => v.key === key || v.id === key
		); // 找到该小题的所属大题
		const smallQuestionList = jsonChange(currentBigQuestion[jsonStr], 'toData'); // 找到该小题所在集合
		if (handleType === 'add') {
			currentBigQuestion[jsonStr] = jsonChange(
				[...jsonChange(currentBigQuestion[jsonStr], 'toData'), newData],
				'toJson'
			);
		}
		if (handleType === 'edit') {
			const newSmallQuestionList = smallQuestionList.map(v => {
				if (v.id === id) {
					return {
						...newData
					};
				} else {
					return v;
				}
			});
			currentBigQuestion[jsonStr] = jsonChange(newSmallQuestionList, 'toJson');
		}
		if (handleType === 'delete') {
			currentBigQuestion[jsonStr] = jsonChange(
				jsonChange(currentBigQuestion[jsonStr], 'toData').filter(
					v => v.id !== id
				),
				'toJson'
			);
		}
		if (handleType === 'up') {
			const questionList = jsonChange(
				currentBigQuestion.questionJson,
				'toData'
			);
			if (questionList[0]?.id === id) {
				return context.message.error('小题已经在最前面');
			} else {
				const currentIndex = questionList.findIndex(v => v.id === id); // 移动前所在索引
				const targetIndex = questionList.findIndex(v => v.id === id) - 1; // 目标索引
				questionList[currentIndex] = questionList[targetIndex];
				questionList[targetIndex] = newData;
				currentBigQuestion.questionJson = jsonChange(
					[...questionList],
					'toJson'
				);
			}
		}
		if (handleType === 'down') {
			const questionList = jsonChange(
				currentBigQuestion.questionJson,
				'toData'
			);
			if (questionList[questionList.length - 1]?.id === id) {
				return context.message.error('小题已经在最后面');
			} else {
				const currentIndex = questionList.findIndex(v => v.id === id); // 移动前所在索引
				const targetIndex = questionList.findIndex(v => v.id === id) + 1; // 目标索引
				questionList[currentIndex] = questionList[targetIndex];
				questionList[targetIndex] = newData;
				currentBigQuestion.questionJson = jsonChange(
					[...questionList],
					'toJson'
				);
			}
		}
		handleBigQuestion('edit', key, currentBigQuestion);
	};

	// 没有大题的缺省页
	const NoneQuestionDom = () => {
		return (
			<div className="none-question-container">
				{type === 1 && (
					<div>可题库选题，试卷中的试题固定不变，每个考生的试题内容相同。</div>
				)}
				{type === 2 && (
					<div>
						可在试卷上保存抽题规则，当考生开始答题时，系统将会为每个考生随机抽出数量相同，但题目内容不完全相同的试题。
					</div>
				)}
				<Button
					type="primary"
					icon={<PlusOutlined />}
					onClick={() => addBigQuestion()}
				>
					添加大题
				</Button>
			</div>
		);
	};

	// 没有小题的缺省页
	const NoneSmallQuestionDom = ({ item }) => {
		return (
			<div className="none-question-container">
				<div>请为当前大题添加题目。</div>
				<Button
					type="primary"
					icon={<PlusOutlined />}
					onClick={() => {
						if (type === 1) {
							setShowQuestionModal(item);
							setRandomModal('none');
						}
						if (type === 2) {
							setShowQuestionModal({
								...randomSmallQuestionInit,
								pid: item.key || item.id,
								id: `${dayjs().valueOf()}`
							});
							setRandomModal('none');
						}
					}}
				>
					添加试题
				</Button>
			</div>
		);
	};
	const bigTotalScore = list => {
		let count = 0;
		list.forEach(v => {
			count += parseInt(v.totalScore || 0);
		});
		return count;
	};
	// 理论试题
	const Theory = () => {
		const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
		return (
			<div className="theory-container">
				<div className="summary-card-container">
					<Button
						ghost
						type="primary"
						icon={<EditOutlined />}
						style={{
							width: 200,
							borderRadius: 6
						}}
						onClick={() => setBatchSetScoreModal(true)}
					>
						批量设置分数
					</Button>
					<div className="question-content-info">
						{bigQuestionList.map((v, index) => (
							<div className="big-item">
								<div className="big-title">
									第{index + 1}大题(共{jsonChange(v[jsonStr], 'toData').length}
									题， 合计{bigTotalScore(jsonChange(v[jsonStr], 'toData'))}分)
								</div>
								<div className="items">
									{jsonChange(v[jsonStr], 'toData').map((v, index) => (
										<div
											key={v.id}
											className="item"
										>
											{index + 1}
										</div>
									))}
								</div>
							</div>
						))}
					</div>

					<Button
						ghost
						type="primary"
						icon={<PlusOutlined />}
						style={{
							width: 200,
							borderRadius: 6
						}}
						onClick={() => addBigQuestion()}
					>
						新建大题
					</Button>
				</div>
				{bigQuestionList.length > 0 ?
					<div className="all-items-card-container">
						<Form form={form}>
							{bigQuestionList.map(v => (
								<BigQuestionCard item={v} />
							))}
						</Form>
						<Button
							type="dashed"
							icon={<PlusOutlined />}
							style={{
								width: '100%'
							}}
							onClick={() => addBigQuestion()}
						>
							新建大题
						</Button>
					</div>
				:	<NoneQuestionDom />}
			</div>
		);
	};

	// 理论试题 大题
	const BigQuestionCard = ({ item }) => {
		const str = type === 1 ? 'questionJson' : 'randomRuleJson';
		const list = jsonChange(item[str], 'toData');
		const totalScore = list
			.map(v => parseInt(v.totalScore))
			.filter(v => !!v)
			.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
		let extractionTotalNum = 0;
		list.forEach(v => {
			if (parseInt(v.extractionTotalNum || 0) > 0) {
				extractionTotalNum += v.extractionTotalNum;
			}
		});
		return (
			<div
				key={item.key}
				className="big-question-card-container"
			>
				<div className="big-question-card-header">
					<div className="left-header">
						<Form.Item
							noStyle
							name={`${item.id || item.key}-title`}
						>
							<Input
								allowClear
								style={{
									width: 500
								}}
								maxLength={30}
								placeholder="请输入大题名称"
							/>
						</Form.Item>
						<DeleteOutlined
							className="icon-style"
							onClick={() => handleBigQuestion('delete', item.key || item.id)}
						/>
						<UpCircleOutlined
							className="icon-style"
							onClick={() => handleBigQuestion('up', item.key || item.id, item)}
						/>
						<DownCircleOutlined
							className="icon-style"
							onClick={() =>
								handleBigQuestion('down', item.key || item.id, item)
							}
						/>
						{jsonChange(item[str], 'toData')?.length > 0 && (
							<Button
								type="primary"
								icon={<PlusOutlined />}
								onClick={() => {
									if (type === 1) {
										setShowQuestionModal(item);
										setRandomModal('none');
									}
									if (type === 2) {
										setShowQuestionModal({
											...randomSmallQuestionInit,
											pid: item.key || item.id,
											id: `${dayjs().valueOf()}`
										});
										setRandomModal('none');
									}
								}}
							>
								添加试题
							</Button>
						)}
					</div>
					<div className="right-header">
						共{extractionTotalNum}题，合计{totalScore}分
						<DownOutlined className="icon-style" />
					</div>
				</div>
				{item.infoStatusEnum === 'TRUE' && (
					<Form.Item
						noStyle
						name={`${item.id || item.key}-desc`}
					>
						<Input
							allowClear
							maxLength={100}
							placeholder="请输入答题说明，该信息考生可见。请不要输入题目数量和分数，因为系统会自动显示"
						/>
					</Form.Item>
				)}

				<Space>
					<Checkbox
						defaultChecked={item.infoStatusEnum === 'TRUE'}
						onChange={e =>
							handleBigQuestion('edit', item.key, {
								...item,
								infoStatusEnum: e.target.checked ? 'TRUE' : 'FALSE'
							})
						}
					>
						大题说明
					</Checkbox>
					<Checkbox
						defaultChecked={item.questionRandomEnum === 'TRUE'}
						onChange={e =>
							handleBigQuestion('edit', item.key, {
								...item,
								questionRandomEnum: e.target.checked ? 'TRUE' : 'FALSE'
							})
						}
					>
						<Tooltip
							title="用户可以设置题目的乱序，以增加考试的公平性和难度"
							placement="top"
						>
							题目乱序 <QuestionCircleOutlined />
						</Tooltip>
					</Checkbox>
					<Checkbox
						defaultChecked={item.optionRandomEnum === 'TRUE'}
						onChange={e =>
							handleBigQuestion('edit', item.key, {
								...item,
								optionRandomEnum: e.target.checked ? 'TRUE' : 'FALSE'
							})
						}
					>
						<Tooltip
							title="用户可以设置选项的乱序，以增加考试的公平性和难度"
							placement="top"
						>
							选项乱序 <QuestionCircleOutlined />
						</Tooltip>
					</Checkbox>
				</Space>
				{type === 1 &&
					(jsonChange(item.questionJson, 'toData')?.length > 0 ?
						jsonChange(item.questionJson, 'toData').map((v, index) => (
							<SmallQuestionCard
								item={v}
								index={index}
								bigQuestion={item}
								bigQuestionKey={item.key || item.id}
							/>
						))
					:	<NoneSmallQuestionDom item={item} />)}
				{type === 2 &&
					(jsonChange(item.randomRuleJson, 'toData')?.length > 0 ?
						jsonChange(item.randomRuleJson, 'toData')
							.map((v, index) => {
								return {
									...v,
									id: `${v.key || v.id}`,
									pid: item.key || item.id
								};
							})
							.map((v, index) => (
								<SmallQuestionRandomCard
									item={v}
									index={index}
									bigQuestionKey={item.key || item.id}
								/>
							))
					:	<NoneSmallQuestionDom item={item} />)}
			</div>
		);
	};

	// 理论试题 小题

	const SmallQuestionCard = ({ item, index, bigQuestionKey }) => {
		const handleQuestionScore = value => {
			handleSmallQuestion('edit', bigQuestionKey, item.id, {
				...item,
				totalScore: value
			});
		};
		return (
			<div
				key={item.id}
				className="small-question-card-container"
			>
				<div className="header">
					<div className="title">
						{index + 1}、{item.questionTypeEnum === 'JUDGE' && '判断题'}
						{item.questionTypeEnum === 'SINGLE_CHOICE' && '单选题'}
						{item.questionTypeEnum === 'MULTIPLE_CHOICE' && '多选题'}
					</div>
					<div className="right">
						<DeleteOutlined
							className="icon-style"
							onClick={() =>
								handleSmallQuestion('delete', bigQuestionKey, item.id, item)
							}
						/>
						<UpCircleOutlined
							className="icon-style"
							onClick={() =>
								handleSmallQuestion('up', bigQuestionKey, item.id, item)
							}
						/>
						<DownCircleOutlined
							className="icon-style"
							onClick={() =>
								handleSmallQuestion('down', bigQuestionKey, item.id, item)
							}
						/>
						<div className="score-input">
							<div>分数</div>
							<InputNumber
								min={0}
								key={item.key}
								style={{
									width: 100
								}}
								precision={0}
								defaultValue={
									type === 2 ?
										item.eachScore * item.extractionTotalNum
									:	item.totalScore
								}
								onBlur={e => {
									if (
										typeof e.target.value === 'number' ||
										!isNaN(Number(e.target.value))
									) {
										handleQuestionScore(e.target.value);
									} else {
										handleQuestionScore(0);
									}
								}}
							/>
						</div>
					</div>
				</div>
				<div className="question-content">
					<div
						className="stem"
						dangerouslySetInnerHTML={{
							__html: item.questionStem || '--'
						}}
					></div>
					{item.questionStemUrl && <img src={item.questionStemUrl}></img>}
					<div className="options">
						{item.options?.map((v, oI) => (
							<div
								key={v.id}
								className="option"
							>
								<div>
									{item.questionTypeEnum === 'JUDGE'
										? oI + 1
										: v.optionNum}.
								</div>
								<div
									dangerouslySetInnerHTML={{
										__html: v.optionName || ''
									}}
								></div>
							</div>
						))}
					</div>
					<div className="footer">
						<div className="right-key">
							正确答案：{' '}
							{item.questionTypeEnum === 'JUDGE'
								?
								item.questionAnswer === 'TRUE'
									?
									'正确'
									: '错误'
								: item.questionAnswer}
						</div>
						<div className="desc-btn">
							<Button
								type="link"
								icon={item.showDesc
									? <UpOutlined />
									: <DownOutlined />}
								onClick={() =>
									handleSmallQuestion('edit', bigQuestionKey, item.id, {
										...item,
										showDesc: !item.showDesc
									})
								}
							>
								解析详情
							</Button>
						</div>
					</div>
					{item.showDesc && (
						<div
							className="desc"
							dangerouslySetInnerHTML={{
								__html: item.questionAnalysis || '无解析'
							}}
						></div>
					)}
				</div>
			</div>
		);
	};

	// 理论随机试题
	const SmallQuestionRandomCard = ({ item, index, bigQuestionKey }) => {
		return (
			<div
				key={item.id}
				className="small-question-card-container"
			>
				<div className="header">
					<div className="title">
						{index + 1}、{item.questionTypeEnum === 'JUDGE' && '判断题'}
						{item.questionTypeEnum === 'SINGLE_CHOICE' && '单选题'}
						{item.questionTypeEnum === 'MULTIPLE_CHOICE' && '多选题'}
					</div>
					<div className="right">
						<div>
							<DeleteOutlined
								className="icon-style"
								onClick={() =>
									handleSmallQuestion('delete', bigQuestionKey, item.id)
								}
							/>
						</div>
						<div className="score-input">
							<div>分数</div>
							<div>{item.totalScore}</div>
						</div>
					</div>
				</div>
				<div className="question-content">
					<div className="stem">
						<Space>
							<div>题数：{item.extractionTotalNum}</div>
							<div>每题分数：{`${item.eachScore}`}</div>
						</Space>
					</div>
					<div
						style={{
							gap: 20,
							display: 'flex',
							padding: '15px 0',
							alignItems: 'center'
						}}
					>
						<div className="tag-global-green">难度题数</div>
						{item.difficultyCondition === 'TRUE' ?
							<Space>
								<div>难：{item.extractionHardNum}</div>
								<div>适中：{item.extractionMiddleNum}</div>
								<div>易：{item.extractionEasyNum}</div>
							</Space>
						:	<div>随机</div>}
					</div>
					<Button
						ghost
						size="small"
						type="primary"
						onClick={() => {
							setShowQuestionModal(item);
							setRandomModal('small');
						}}
					>
						更改抽题规则
					</Button>
				</div>
			</div>
		);
	};

	// 实操题缺省页
	const PracticeNone = () => {
		return (
			<div className="none-question-practice-container">
				{type === 1 && (
					<div>可题库选题，试卷中的试题固定不变，每个考生的试题内容相同。</div>
				)}
				{type === 2 && (
					<div>
						可在试卷上保存抽题规则，当考生开始答题时，系统将会为每个考生随机抽出数量相同，但题目内容不完全相同的试题。
					</div>
				)}
				<Button
					type="primary"
					icon={<PlusOutlined />}
					onClick={() => {
						setRandomModal('none');
						setShowQuestionModal({
							...bigQuestionInitData,
							key: `${dayjs().valueOf()}`
						});
					}}
				>
					添加试题
				</Button>
			</div>
		);
	};

	// 实操题
	const Practice = () => {
		return (
			<div className="practice-container">
				{type === 1 &&
					(bigQuestionList.length > 0 ?
						bigQuestionList.map(v => (
							<div
								key={v.key}
								style={{
									gap: 16,
									display: 'flex',
									flexDirection: 'column'
								}}
							>
								{jsonChange(v.questionJson, 'toData')?.map(v2 => (
									<PracticeFixed
										item={v2}
										bigQuestionKey={v.key}
										bigQuestionData={v}
									/>
								))}
							</div>
						))
					:	<PracticeNone />)}
				{type === 2 &&
					(bigQuestionList.length > 0 ?
						bigQuestionList.map(v => (
							<div
								key={v.key}
								style={{
									gap: 16,
									display: 'flex',
									flexDirection: 'column'
								}}
							>
								{jsonChange(v.randomRuleJson, 'toData')?.map(v2 => (
									<PracticeRandom
										item={v2}
										bigQuestionKey={v.key}
										bigQuestionData={v}
									/>
								))}
							</div>
						))
					:	<PracticeNone />)}
			</div>
		);
	};

	// 实操 固定题
	const PracticeFixed = ({ item, bigQuestionKey, bigQuestionData }) => {
		return (
			<div
				key={item.id}
				className="practice-fixed-container"
			>
				<div className="practice-fixed-top">
					<div className="practice-fixed-top-info">
						<div
							dangerouslySetInnerHTML={{
								__html: item.questionStem || ''
							}}
						></div>
						<div className="info-score">
							<DeleteOutlined
								className="icon-style"
								onClick={() => setBigQuestionList([])}
							/>
							<div>合计 {item.queTotalScore || 0} 分</div>
						</div>
					</div>
				</div>
				<div className="fixed-desc">
					<div className="step-items">
						<Tabs
							items={[
								{
									key: '1',
									label: '试题说明',
									children: (
										<div
											dangerouslySetInnerHTML={{
												__html: item.questionDescription || ''
											}}
										></div>
									)
								},
								{
									key: '2',
									label: '试题内容',
									children: (
										<div>
											<Table
												rowKey="id"
												columns={[
													{
														width: '20%',
														title: '考试项目',
														onCell: (record, index) => {
															return {
																rowSpan: record.options.length
															};
														},
														render: record => {
															return record.optionItem;
														}
													},
													{
														width: '20%',
														title: '考核内容',
														dataIndex: 'optionContent'
													},
													{
														width: '20%',
														title: '配分',
														dataIndex: 'optionRaction'
													},
													{
														width: '20%',
														title: '评分标准',
														dataIndex: 'optionScoreContent'
													},
												]}
												pagination={false}
												dataSource={handleAllOption(item.optionsList || [])}
											/>
										</div>
									)
								}
							]}
						/>
					</div>
				</div>
			</div>
		);
	};
	// 实操 随机题
	const PracticeRandom = ({ item, bigQuestionData, bigQuestionKey }) => {
		return (
			<div className="practice-fixed-container">
				<div className="practice-fixed-top">
					<div className="practice-fixed-top-info">
						<div>实操题</div>
						<div className="info-score">
							<DeleteOutlined
								className="icon-style"
								onClick={() => setBigQuestionList([])}
							/>
							<div>合计 {bigQuestionData.queTotalScore || '--'} 分</div>
						</div>
					</div>
				</div>
				{jsonChange(bigQuestionData.randomRuleJson, 'toData').map(v => (
					<div
						key={v.id}
						className="desc-content"
					>
						<div className="desc-item">
							<div>题数： {v.extractionTotalNum}</div>
							<div>试题分数： {v.totalScore || 0}</div>
						</div>
						<div className="desc-item">
							<div className="tag-global-green">难度题数</div>
							{v.difficultyCondition === 'TRUE' ?
								<div>
									难：{v.extractionHardNum} &nbsp; 适中：{' '}
									{v.extractionMiddleNum} &nbsp; 易： {v.extractionEasyNum}
								</div>
							:	<div>随机</div>}
						</div>
						<Button
							ghost
							size="small"
							type="primary"
							style={{
								width: 116
							}}
							onClick={() => {
								setShowQuestionModal({
									...v,
									pid: bigQuestionKey,
								});
								setRandomModal('small');
							}}
						>
							更改抽题规则
						</Button>
					</div>
				))}
			</div>
		);
	};

	// 计算当前所有大题的所有小题数量
	const countAllQuestionNum = () => {
		const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
		let num = 0;
		if (type === 1) {
			// 固定题计算小题数量
			bigQuestionList.forEach(v => {
				num += jsonChange(v[jsonStr], 'toData').length;
			});
		}
		if (type === 2) {
			// 随机题计算小题数量
			bigQuestionList.forEach(v => {
				jsonChange(v[jsonStr], 'toData').forEach(v2 => {
					num += Number(v2.extractionTotalNum || 0);
				});
			});
		}
		return num;
	};
	// 计算当前所有大题的所有总分
	const countAllQuestionScore = () => {
		let score = 0;
		if(papersDetail?.paperTypeEnum === 'OPERATION'){
			bigQuestionList.forEach(v => {
				score += jsonChange(v.questionJson, 'toData').reduce((acc, cur) => {
					return acc + Number(cur.queTotalScore )|| 0;
				}, 0);
				// score += v.totalScore || 0;
			});
		}
		else{
			bigQuestionList.forEach(v => {
				score += v.totalScore || 0;
			});
		}

		return score;
	};
	const save = () => {
		const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
		const values = form.getFieldsValue();
		let flag = ''; // 验证表单的
		if (!values.paperName) {
			// 验证试卷名
			flag = '请填写试卷名';
		}
		for (let key in values) {
			if (key.indexOf('teamExamInfo') !== -1 && !values[key]) {
				// 实操 验证内容及要求是否填写
				flag = '请填写考试内容及要求';
			}
			if (key.indexOf('title') !== -1 && !values[key]) {
				// 理论 验证大题名称是否填写
				flag = '请输入大题名称';
			}
			if (key.indexOf('desc') !== -1 && !values[key]) {
				// 理论 验证答题说明是否填写
				flag = '请输入答题说明';
			}
		}
		if (flag) {
			return context.message.error(flag);
		}
		const params = {
			bigQuestionNum: bigQuestionList.length,
			paperId: papersDetail.id,
			paperName: values.paperName,
			proQuestionTeamInfoUpdateAddList: bigQuestionList.map((v, index) => ({
				...v,
				sort: index,
				paperId: papersDetail.id,
				questionNum: jsonChange(v[jsonStr], 'toData').length,
				teamExamInfo: form.getFieldValue(`${v.key}-teamExamInfo`),
				teamInfo: form.getFieldValue(`${v.key || v.id}-desc`),
				teamTitle: form.getFieldValue(`${v.key || v.id}-title`)
			})),
			questionNum: countAllQuestionNum(),
			selectTopicTypeEnum: type === 1 ? 'FIX' : 'RANDOM',
			totalScore: countAllQuestionScore(),
			version: papersDetail.version
		};
		props.getUpdateAllTeamInfoAction(params).then(resp => {
			if (resp.success) {
				context.message.success('保存成功');
				props.history.push('./list');
			}
		});
	};

	return (
    <div className="create-test-paper-container">
      <div className="title">
        <h2>新建试卷</h2>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={loading}
          onClick={() => save()}
        >
          保存
        </Button>
      </div>
      <div className="test-paper-type-info">
        <div className="top">
          <div className="tag-global-blue">
            {papersDetail?.paperTypeEnum === "OPERATION"
              ? "实操试卷"
              : "理论试卷"}
          </div>
          <div className="score-info">
            {testType === "THEORY" && (
              <>
                <div className="item">
                  <span>{bigQuestionList.length}</span>
                  大题
                </div>
                <div>|</div>
                <div className="item">
                  <span>{countAllQuestionNum()}</span>
                  小题
                </div>
                <div>|</div>
              </>
            )}
            <div className="item">
              总分
              <span>{countAllQuestionScore()}</span>分
            </div>
          </div>
        </div>
        <div className="bottom">
          <Form form={form}>
            <Form.Item noStyle name="paperName">
              <Input
                allowClear
                key={papersDetail.id}
                style={{
                  width: 680,
                }}
                maxLength={50}
                placeholder="请输入试卷名称"
                defaultValue={papersDetail?.paperName}
              />
            </Form.Item>
          </Form>
          <Button
            ghost
            type="primary"
            onClick={() => {
              const pathname =
                testType === "THEORY" ? "Examination" : "Evaluation";
              props.history.push(`./${pathname}?id=${papersDetail.id}`);
            }}
          >
            预览试卷
          </Button>
        </div>
      </div>

      <div className="test-paper-content-container">
        <div className="header">
          <div className="name">组卷方式:</div>
          <Radio.Group
            value={type}
            options={[
              {
                label: "固定试题组卷",
                value: 1,
              },
              {
                label: "随机抽题组卷",
                value: 2,
              },
            ]}
            optionType="button"
            buttonStyle="solid"
            onChange={(e) => {
              setType(e.target.value);
              setBigQuestionList([]);
            }}
          />
        </div>

        <div className="content">
          <div className="content-overflow">
            {testType === "THEORY" && <Theory />}
            {testType === "OPERATION" && <Practice />}
          </div>
        </div>
      </div>
      {!!showQuestionModal && type === 1 && (
        <QuestionModal
					paperTypeEnum={papersDetail?.paperTypeEnum}
          onOk={({ selectedRows }) => {
						console.log(selectedRows)
            if (testType === "OPERATION") {
              scAdd(selectedRows);
            } else {
              addSmallQuestion(selectedRows);
            }
          }}
          onCancel={() => setShowQuestionModal(false)}
        />
      )}
      {!!showQuestionModal && type === 2 && (
        <RandomQuestionModal
          close={() => {
            setShowQuestionModal(null);
            setRandomModal("");
          }}
          jsonChange={jsonChange}
          randomModal={randomModal}
          currentData={showQuestionModal}
          setBigQuestionList={setBigQuestionList}
          handleSmallQuestion={handleSmallQuestion}
          randomSmallQuestionInit={randomSmallQuestionInit}
        />
      )}
      {batchSetScoreModal && (
        <BatchSetScoreModal
          type={type}
          close={() => setBatchSetScoreModal(false)}
          jsonChange={jsonChange}
          bigQuestionList={bigQuestionList}
          setBigQuestionList={setBigQuestionList}
        />
      )}
    </div>
  );
};
export default Connect([NS_QUESTION_MANAGE], true)(CreateTeatPaper);
