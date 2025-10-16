import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Button, Col, message, Modal, Row } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';

import { NS_GLOBAL } from '~/enumerate/namespace';

import './index.less';

const ModalShow = (
	title = '考试时间提示',
	content = '',
	type = 'warning',
	onOk = () => {}
) => {
	return Modal[type]({
		title,
		content,
		okText: '我知道了',
		onOk
	});
};
const Examination = props => {
	const id = tools.routerParamQuery().id;
	const [messageApi, contextHolder] = message.useMessage();
	const [questions, setQuestions] = React.useState({}); // 试卷相关数据
	const [bigQuestionTitle, setBigQuestionTitle] = React.useState('');
	const [answer, setAnswer] = React.useState({});
	const [mark, setMark] = React.useState([0, 0]);
	React.useEffect(() => {
		props
			.getQuestionExamListAction({
				id
			})
			.then(res => {
				const newSource = {
					examTheoryCO: res.data
				};
				if (newSource) {
					setQuestions(newSource);
					// 默认选中第一个
					setAnswer(newSource?.examTheoryCO?.models[0].questions[0]);
				} else {
					messageApi.open({
						type: 'error',
						content: '系统异常，请稍后再试'
					});
				}
			});
	}, [props?.location?.state?.id]);

	/**
	 * 上一题
	 */
	const previousQuestion = () => {
		const [A, B] = mark;
		if (A === 0 && B === 0) {
			return ModalShow('提示', '没有上一题了');
		} else {
			const [A, B] = mark;
			let BB = B - 1,
				AA = A;
			const {
				examTheoryCO: { models }
			} = questions;
			if (BB === -1) {
				// 上一个大题
				AA = AA - 1;
				BB = models[AA].questions.length - 1;
				let Next = models[AA].questions[BB];
				setAnswer(Next);
				setMark([AA, BB]);
			} else {
				let Next = models[AA].questions[BB];
				setAnswer(Next);
				setMark([AA, BB]);
			}
		}
	};

	/**
	 * 下一题计算
	 */
	const nextQuestion = () => {
		const [A, B] = mark;
		let BB = B + 1,
			AA = A;
		const {
			examTheoryCO: { models }
		} = questions;
		if (models[AA].questions.length === BB) {
			// 下一个大题
			AA = AA + 1;
			BB = 0;
			if (AA > models.length - 1) {
				return ModalShow('提示', '没有下一题了');
			}
			let Next = models[AA].questions[BB];
			setAnswer(Next);
			setMark([AA, BB]);
		} else {
			let Next = models[AA].questions[BB];
			setAnswer(Next);
			setMark([AA, BB]);
		}
	};

	/**
	 * 点击每一个小题切换试题
	 */
	const switchQuestions = (index, indexToe) => {
		if (index >= 0 && indexToe >= 0) {
			setMark([index, indexToe]);
			setAnswer(questions.examTheoryCO.models[index].questions[indexToe]);
		}
	};
	React.useEffect(() => {
		const [A] = mark;
		setBigQuestionTitle(questions.examTheoryCO?.models[A].modelContext);
	}, [mark, questions]);
	return (
		<div className={'examination-box-container'}>
			<div className="examination-box">
				<div className="content">
					<Row
						gutter={16}
						className="h100"
					>
						<Col
							span={6}
							className="left-conten"
						>
							<Button
								type="primary"
								style={{
									width: '80%'
								}}
								onClick={() => props.history.goBack()}
							>
								结束预览
							</Button>
						</Col>
						<Col
							span={14}
							className="h100"
						>
							<div className="answer-content">
								<div className="answer-content--title">
									<div className="flex jusCont-SpBe borderEnd padB-10">
										<div className="answer-content--title--topicScore">
											<span
												style={{
													paddingRight: 10
												}}
												className="fontW600"
											>
												{bigQuestionTitle}
											</span>
											（共
											{questions?.examTheoryCO?.models[ mark[ 0 ] ]?.num}
											题，总计
											{questions?.examTheoryCO?.models[ mark[ 0 ] ]?.sumScore}分）
										</div>
									</div>
									<div
										className="answer-content--msg"
										dangerouslySetInnerHTML={{
											__html: answer?.questionStem || ''
										}}
									></div>
								</div>

								<div className="answer-content--xuan">
									<div className="h80">
										{answer?.options?.map((che, index) => (
											<div
												key={index}
												className="answer-content--options"
											>
												<div
													style={{
														display: 'flex'
													}}
												>
													<div
														className={
															che.choose
																?
																'answer-content--options--radio'
																: 'answer-content--options--yuan'
														}
													/>
													<div
														style={{
															display: 'flex'
														}}
													>
														<div>{che.optionNum && `${che.optionNum} . `} </div>
														<div
															dangerouslySetInnerHTML={{
																__html: che.optionName || ''
															}}
														></div>
													</div>
												</div>
											</div>
										))}
									</div>
								</div>
								<div className="answer-content--end">
										<Button
											type="primary"
											icon={<LeftOutlined />}
											onClick={() => previousQuestion()}
										>
											上一题
										</Button>
										<Button
											type="primary"
											icon={<RightOutlined />}
											iconPosition="end"
											onClick={() => nextQuestion()}
										>
											下一题
										</Button>
									</div>
							</div>
						</Col>
						<Col
							span={4}
							className="bgfff left-conten"
						>
							<div className="answerSheets-title">
								{questions?.examTheoryCO?.title} （共
								{questions?.examTheoryCO?.num}题，
								{questions?.examTheoryCO?.sumScore}分）
							</div>
							<div className="answerSheets">
								{/*作答区域*/}
								<div className="serial_number marTop20">
									{questions?.examTheoryCO?.models?.map((item, index) => {
										return (
											<div key={index}>
												<strong>{item.modelTitle}</strong>
												<div className="serial_number-box marTop10">
													{item?.questions.map((serial, indexToe) => {
														return (
															<div
																key={indexToe}
																className={
																	index === mark[0] && indexToe === mark[1] ?
																		'serial_number-box--current'
																	: serial.mark ?
																		'serial_number-box--mark'
																	: serial.choose ?
																		'serial_number-box--done'
																	:	''
																}
																onClick={() => {
																	setMark([index, indexToe]);
																	switchQuestions(index, indexToe);
																}}
															>
																{indexToe + 1}
															</div>
														);
													})}
												</div>
											</div>
										);
									})}
								</div>
							</div>
						</Col>
					</Row>
				</div>
			</div>
			{contextHolder}
		</div>
	);
};
export default Connect([NS_GLOBAL], true)(Examination);
