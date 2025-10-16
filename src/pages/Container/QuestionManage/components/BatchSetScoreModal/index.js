import React from 'react';

import { Form, InputNumber, Modal } from 'antd';

// 批量设置分数
const BatchSetScoreModal = props => {
	const { type, close, jsonChange, bigQuestionList, setBigQuestionList } =
		props;
	const [form] = Form.useForm();
	const submit = () => {
		const values = form.getFieldsValue();
		const jsonStr = type === 1 ? 'questionJson' : 'randomRuleJson';
		setBigQuestionList(list => {
			for (let key in values) {
				list.forEach((v, index) => {
					if (v.key === key) {
						list[index] = {
							...v,
							randomRuleJson:
								type === 2 ?
									jsonChange(
										jsonChange(v[jsonStr], 'toData').map(v2 => ({
											...v2,
											totalScore:
												type === 1 ?
													Number(values[key] || 0)
												:	Number(values[key] || 0) * v2.extractionTotalNum
										})),
										'toJson'
									)
								:	'[]',
							questionJson:
								type === 1 ?
									jsonChange(
										jsonChange(v[jsonStr], 'toData').map(v2 => ({
											...v2,
											totalScore:
												type === 1 ?
													Number(values[key] || 0)
												:	Number(values[key] || 0) * v2.extractionTotalNum
										})),
										'toJson'
									)
								:	'[]',
							totalScore:
								type === 1 ?
									values[key] * jsonChange(v[jsonStr], 'toData').length
								:	jsonChange(v[jsonStr], 'toData')[0]?.extractionTotalNum *
									Number(values[key] || 0)
						};
					}
				});
			}
			return [...list];
		});
		close();
	};
	return (
		<Modal
			open
			title="批量设置分数"
			onOk={() => submit()}
			onCancel={() => close()}
		>
			<div
				style={{
					gap: 10,
					display: 'flex',
					flexDirection: 'column'
				}}
			>
				{bigQuestionList.map((v, index) => (
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-around'
						}}
					>
						<div>第 {index + 1} 大题</div>
						<div>共{jsonChange(v.questionJson, 'toData').length}题</div>
						<div
							style={{
								display: 'flex',
								alignItems: 'center'
							}}
						>
							每题&nbsp;
							<Form form={form}>
								<Form.Item
									noStyle
									name={`${v.key}`}
								>
									<InputNumber
										min={0}
										precision={0}
										placeholder="请输入"
									/>
								</Form.Item>
							</Form>
							&nbsp; 分
						</div>
					</div>
				))}
			</div>
		</Modal>
	);
};
export default BatchSetScoreModal;
