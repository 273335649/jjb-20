import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Form, Input, Modal, Select, TreeSelect } from 'antd';

import { InjectContext } from '~/enumerate/context';
import { NS_QUESTION_MANAGE } from '~/enumerate/namespace';
import { dealTreeParentDisabledStyle } from '~/enumerate/tools';

// 新增或修改试卷弹窗
const SetTestPaperModal = props => {
	const context = React.useContext(InjectContext);
	const { close, currentData } = props;
	const { loading, typeTreeInfo } = props.questionManage;
	const [form] = Form.useForm();
	const submit = values => {
		const atctionStr = currentData ? 'editPaperTmpAction' : 'addPaperTmpAction';
		props[atctionStr]({
			...values,
			id: currentData?.id,
			version: currentData?.version
		}).then(resp => {
			if (resp.success) {
				close(true);
				context.message.success('操作成功');
			}
		});
	};
	React.useEffect(() => {
		if (currentData) {
			form.setFieldsValue(currentData);
		}
	}, [currentData]);
	return (
		<Modal
			open
			title={currentData ? '修改试卷' : '新增试卷'}
			maskClosable={false}
			okButtonProps={{
				loading
			}}
			onOk={() => form.submit()}
			onCancel={() => close()}
		>
			<Form
				form={form}
				onFinish={values => submit(values)}
			>
				{currentData && <Form.Item
					name="id"
					label="试卷编码"
				>
					<Input
						disabled
						variant='borderless'
					/>
				</Form.Item>}
				<Form.Item
					required
					name="paperName"
					label="试卷名称"
					rules={[
						{
							required: true,
							message: '请输入试卷名称'
						}
					]}
				>
					<Input
						allowClear
						maxLength={50}
						placeholder="请输入试卷名称"
					/>
				</Form.Item>
				<Form.Item
					required
					name="typeId"
					label="所属分类"
					rules={[
						{
							required: true,
							message: '请选择所属分类'
						}
					]}
				>
					<TreeSelect
						allowClear
						treeDefaultExpandAll
						treeData={dealTreeParentDisabledStyle(typeTreeInfo, 'childrenList')}
						fieldNames={{
							value: 'id',
							label: 'typeName',
							children: 'childrenList'
						}}
						placeholder="请选择"
					/>
				</Form.Item>
				<Form.Item
					required
					name="paperTypeEnum"
					label="试卷类型"
					rules={[
						{
							required: true,
							message: '请选择试卷类型'
						}
					]}
				>
					<Select
						allowClear
						placeholder="请选择"
					>
						<Select.Option value="THEORY">理论</Select.Option>
						<Select.Option value="OPERATION">实操</Select.Option>
					</Select>
				</Form.Item>
			</Form>
		</Modal>
	);
};
export default Connect([NS_QUESTION_MANAGE], true)(SetTestPaperModal);
