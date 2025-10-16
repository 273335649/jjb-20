import React from 'react';
import dayjs from 'dayjs';

import { DeleteOutlined } from '@ant-design/icons';
import { Select, Form, InputNumber, Button } from 'antd';

import './index.less';

const initGroup = {
	examSubjectRules: [
		{
			extValues: {},
			passScore: 0,
			ruleEnum: undefined,
			subjectCode: undefined,
			subjectName: undefined,
			conditionEnum: undefined
		}
	],
	passScore: 0,
	ruleEnum: undefined
};
const initSubject = {
	extValues: {},
	passScore: 0,
	ruleEnum: undefined,
	subjectCode: undefined,
	subjectName: undefined,
	conditionEnum: undefined
};
const ConditionGroup = props => {
	const { subjectList, examScoreGroupRules, setExamScoreGroupRules } = props;
	const handleChange = (key, value, gIndex, sIndex) => {
		setExamScoreGroupRules(list => {
			const newArr = [];
			list.forEach(v => {
				if (sIndex) {
					// 修改科目
					if (gIndex === v.id) {
						const newSubArr = [];
						v.examSubjectRules?.forEach(v2 => {
							if (sIndex === v2.id) {
								const obj = v2;
								obj[key] = value;
								newSubArr.push({
									...obj
								});
							} else {
								newSubArr.push(v2);
							}
						});
						newArr.push({
							...v,
							examSubjectRules: newSubArr
						});
					} else {
						newArr.push(v);
					}
				} else {
					// 修改分组
					if (v.id === gIndex) {
						const obj = v;
						obj[key] = value;
						newArr.push({
							...obj
						});
					} else {
						newArr.push(v);
					}
				}
			});
			return newArr;
		});
	};
	const SubjectItem = ({
		groupIndex,
		item,
		subIndex,
		examSubjectRules,
		groupItem
	}) => {
		const handleDelete = () => {
			setExamScoreGroupRules(list =>
				list.map(g => {
					if (g.id === groupItem.id) {
						return {
							...g,
							examSubjectRules: g.examSubjectRules.filter(s => s.id !== item.id)
						};
					} else {
						return g;
					}
				})
			);
		};
		const addSubject = () => {
			setExamScoreGroupRules(list => {
				const newSub = [];
				list.forEach((v, index) => {
					if (v.id === groupItem.id) {
						newSub.push({
							...v,
							examSubjectRules: [
								...v.examSubjectRules,
								{
									...initSubject,
									id: `${dayjs().valueOf()}`
								}
							]
						});
					} else {
						newSub.push(v);
					}
				});
				return newSub;
			});
		};
		return (
			<div
				key={`${groupIndex}-${subIndex}`}
				className="subject-item-container"
			>
				{subIndex > 0 && (
					<div
						style={{
							marginBottom: 16
						}}
					>
						<Form.Item noStyle>
							<Select
								allowClear
								style={{
									width: 160
								}}
								placeholder={`科目${subIndex}、${subIndex + 1}通过条件`}
								defaultValue={item.ruleEnum}
								onChange={value => {
									if (value) {
										handleChange('ruleEnum', value, groupItem.id, item.id);
									} else {
										handleChange('ruleEnum', undefined, groupItem.id, item.id);
									}
								}}
							>
								<Select.Option value="SS">开始-开始</Select.Option>
								<Select.Option value="FS">完成-开始</Select.Option>
								<Select.Option value="FF">完成-完成</Select.Option>
								<Select.Option value="SF">开始-完成</Select.Option>
							</Select>
						</Form.Item>
					</div>
				)}
				<div
					style={{
						display: 'flex',
						gap: 16
					}}
				>
					<Form.Item noStyle>
						<Select
							allowClear
							style={{
								width: 160
							}}
							placeholder={`请选择科目${subIndex + 1}`}
							defaultValue={item.subjectCode}
							onChange={value => {
								if (value) {
									handleChange('subjectCode', value, groupItem.id, item.id);
								} else {
									console.log('11');
									handleChange('subjectCode', undefined, groupItem.id, item.id);
								}
							}}
						>
							{subjectList.map(v => (
								<Select.Option
									key={v.subjectCode}
									value={v.subjectCode}
								>
									{v.subjectName}
								</Select.Option>
							))}
						</Select>
					</Form.Item>
					<Form.Item noStyle>
						<Select
							allowClear
							style={{
								width: 160
							}}
							placeholder={`科目${subIndex + 1}分值条件`}
							defaultValue={item.conditionEnum}
							onChange={value => {
								if (value) {
									handleChange('conditionEnum', value, groupItem.id, item.id);
								} else {
									handleChange(
										'conditionEnum',
										undefined,
										groupItem.id,
										item.id
									);
								}
							}}
						>
							<Select.Option value="EXAM_DECIDER_EQ">等于</Select.Option>
							<Select.Option value="EXAM_DECIDER_NE">不等于</Select.Option>
							<Select.Option value="EXAM_DECIDER_GT">大于</Select.Option>
							<Select.Option value="EXAM_DECIDER_GE">大于等于</Select.Option>
							<Select.Option value="EXAM_DECIDER_LT">小于</Select.Option>
							<Select.Option value="EXAM_DECIDER_LE">小于等于</Select.Option>
						</Select>
					</Form.Item>
					<Form.Item noStyle>
						<InputNumber
							min={0}
							style={{
								width: 160
							}}
							precision={0}
							placeholder={`科目${subIndex + 1}目标分值`}
							defaultValue={item.passScore}
							onBlur={e =>
								handleChange('passScore', e.target.value, groupItem.id, item.id)
							}
						/>
					</Form.Item>
					{subIndex > 0 && <DeleteOutlined onClick={() => handleDelete()} />}
				</div>
				{subIndex + 1 === examSubjectRules.length && (
					<>
						<div
							style={{
								marginTop: 16
							}}
						>
							<Form.Item noStyle>
								<InputNumber
									min={0}
									style={{
										width: 160
									}}
									precision={0}
									placeholder="科目通过总分值"
									defaultValue={groupItem.passScore}
									onBlur={e =>
										handleChange('passScore', e.target.value, groupItem.id)
									}
								/>
							</Form.Item>
						</div>
						<Button
							ghost
							size="small"
							type="primary"
							style={{
								marginTop: 16
							}}
							onClick={() => addSubject()}
						>
							添加科目
						</Button>
					</>
				)}
			</div>
		);
	};
	return (
		<div className="condition-container">
			<div>
				<Button
					ghost
					size="small"
					type="primary"
					onClick={() =>
						setExamScoreGroupRules(list => [
							...list,
							{
								...initGroup,
								id: `${dayjs().valueOf()}`,
								examSubjectRules: [
									{
										...initSubject,
										id: `${dayjs().valueOf() + 1}`
									}
								]
							}
						])
					}
				>
					添加条件组
				</Button>
			</div>
			{examScoreGroupRules.map((v, groupIndex) => (
				<div
					key={`${groupIndex}`}
					className="condition-item-container"
				>
					{groupIndex > 0 && (
						<div
							style={{
								marginBottom: 16
							}}
						>
							<Form.Item noStyle>
								<Select
									allowClear
									key={`${groupIndex}-${v.id}`}
									style={{
										width: 160
									}}
									placeholder="请选择"
									defaultValue={v.ruleEnum}
									onChange={e => handleChange('ruleEnum', e, v.id)}
								>
									<Select.Option value="SS">开始-开始</Select.Option>
									<Select.Option value="FS">完成-开始</Select.Option>
									<Select.Option value="FF">完成-完成</Select.Option>
									<Select.Option value="SF">开始-完成</Select.Option>
								</Select>
							</Form.Item>
						</div>
					)}
					<h3>条件组 {groupIndex + 1}</h3>
					{v.examSubjectRules?.map((v2, subIndex) => (
						<SubjectItem
							item={v2}
							subIndex={subIndex}
							groupItem={v}
							groupIndex={groupIndex}
							examSubjectRules={v.examSubjectRules}
						/>
					))}
				</div>
			))}
		</div>
	);
};
export default ConditionGroup;
