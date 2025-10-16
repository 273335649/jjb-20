import React from 'react';

import { Button, Checkbox, message } from 'antd';
import { CopyOutlined } from '@ant-design/icons';

import './index.less';

// 试卷卡片
const TestPaperCard = props => {
	const { item, deleteById, selectRows, setSelectRows, copePaper, showTestPaperModal } =
		props;
	return (
		<div
			key={item.key}
			className="question-test-paper-card-container"
		>
			<div className="content">
				<div className="title-info">
					<div className="left">
						<Checkbox
							checked={!!selectRows.find(v => v.id === item.id)}
							onChange={e => {
								if (
									e.target.checked &&
									!selectRows.find(v => v.id === item.id)
								) {
									setSelectRows(rows => [...rows, item]);
								} else {
									setSelectRows(rows => rows.filter(v => v.id !== item.id));
								}
							}}
						>
							{item.paperName}
						</Checkbox>
						<div className="tips">
							{item.paperTypeEnum === 'THEORY' && (
								<div className="tag-global-blue">理论试卷</div>
							)}
							{item.paperTypeEnum === 'OPERATION' && (
								<div className="tag-global-blue">实操试卷</div>
							)}
							{item.selectTopicTypeEnum === 'FIX' && (
								<div className="tag-global-orange">固定抽卷</div>
							)}
							{item.selectTopicTypeEnum === 'RANDOM' && (
								<div className="tag-global-green">随机抽卷</div>
							)}
						</div>
						<div className='id-copy'>
							<span className='id-text'>{item.id}</span>
							<a
								className='copy-icon'
								onClick={() => {
									navigator.clipboard.writeText(item.id);
									message.success('复制成功');
								}}
							>
								<CopyOutlined />
							</a>
						</div>
					</div>
					<div className="right">
						<div>题目： {item.questionNum || 0}</div>
						<div>|</div>
						<div>总分： {item.totalScore || '--'}</div>
					</div>
				</div>
				<div className="action-info">
					<div className="desc-info">
						<div>创建人：{item.createName}</div>
						<div>更新时间：{item.updateTime}</div>
					</div>
					<div className="action-btn">
						<Button
							type="link"
							onClick={() => {
								const pathname =
									item.paperTypeEnum === 'THEORY' ?
										'Examination'
										: 'Evaluation';
								props.history.push(`./${pathname}?id=${item.id}`);
							}}
						>
							预览
						</Button>
						<Button
							type="link"
							onClick={() =>
								props.history.push(
									`createTestPaper?id=${item.id}&testType=${item.paperTypeEnum}`
								)
							}
						>
							试卷配置
						</Button>
						<Button
							type="link"
							onClick={() => showTestPaperModal()}
						>
							编辑
						</Button>
						<Button
							type="link"
							onClick={() => copePaper()}
						>
							复制
						</Button>
						<Button
							type="link"
							style={{
								paddingRight: 0
							}}
							onClick={() => deleteById([item.id])}
						>
							删除
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};
export default TestPaperCard;
