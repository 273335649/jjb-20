import React from 'react';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Button, Col, Input, message, Row, Tabs } from 'antd';

import { NS_GLOBAL } from '~/enumerate/namespace';

import './index.less';

// 考评界面
const evaluation = props => {
	const id = tools.routerParamQuery().id;
	const [messageApi, contextHolder] = message.useMessage();
	const [paperData, setPaperData] = React.useState({}); // 试卷相关数据
	const [answer, setAnswer] = React.useState({});
	const [grades, setGrades] = React.useState({
		cumulativeBuckle: 0,
		cumulativeScore: 0
	}); // 成绩汇总
	const [leftList, setLeftList] = React.useState([]); // 右侧列表数据

	React.useEffect(() => {
		/**
		 * 获取试卷数据
		 */
		props
			.getQuestionExamListAction({
				id
			})
			.then(res => {
				const newSource = {
					examOperationCO: res.data
				};
				if (newSource) {
					let score = 0;
					const depData = newSource.examOperationCO.models[0];
					for (let i = 0; i < depData.questions[0].optionsList.length; i++) {
						const itemLIst = depData.questions[0].optionsList[i].options;
						score += itemLIst.reduce(
							(cont, item) => cont + parseInt(item.optionRaction ?? 0),
							0
						);
					}
					setGrades({
						cumulativeBuckle: 0,
						cumulativeScore: score
					});
					setLeftList(
						newSource.examOperationCO.models[0]?.questions[0]?.optionsList
					); // 右侧列表数据

					setPaperData(newSource);

					// 默认选中第一个

					setAnswer(
						newSource.examOperationCO.models[0].questions[0].optionsList[0]
					);
				} else {
					messageApi.open({
						type: 'error',
						content: '系统异常，请稍后再试'
					});
				}
			});
	}, []);
	console.log(leftList, paperData);
	const TabChild = ({ item }) => {
		return (
			<div>
				<h3>{paperData.examOperationCO?.title}</h3>
				{item.options.map(v => (
					<div key={v.id}>
						<div>{v.optionItem + '(' + v.optionRaction + '分)'}</div>
						<div>{v.optionScoreContent}</div>
					</div>
				))}
			</div>
		);
	};
	return (
		<div className='evaluation-container'>
			<div className="evaluation-container-content">
				<div
					style={{
						height: '100%',
						justifyContent: 'space-between'
					}}
				>
					<Tabs
						items={leftList.map((v, index) => ({
							label: v.optionItem,
							key: `${index}`,
							children: <TabChild item={v} />
						}))}
						tabPosition="left"
					/>
				</div>
			</div>
			{contextHolder}
		</div>
	);
};
export default Connect([NS_GLOBAL], true)(evaluation);
