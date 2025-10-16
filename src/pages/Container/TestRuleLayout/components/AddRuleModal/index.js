import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { success } from 'jjb-react-admin-component-new/shared/message';
import { Form, Input, Modal, Select, Spin, TreeSelect } from 'antd';

import { InjectContext } from '~/enumerate/context';
import { dealTreeParentDisabledStyle } from '~/enumerate/tools';
import { NS_TEST_RULE_LAYOUT, NS_GLOBAL } from '~/enumerate/namespace';

function rule(text, label) {
	const reg = /^[^0-9]/; // 数字开头
	const reg2 = /^\S+$/; // 空格
	const reg3 = /[\u4e00-\u9fa5]/; // 中文
	if (!text) {
		return Promise.reject(`请输入${label}`);
	}
	if (!reg.test(text)) {
		return Promise.reject(`${label}不能以数字开头`);
	}
	if (!reg2.test(text)) {
		return Promise.reject(`${label}不能有空格`);
	}
	if (reg3.test(text)) {
		return Promise.reject(`${label}不能有中文`);
	}
	return Promise.resolve();
}
const AddRuleModal = props => {
	const context = React.useContext(InjectContext);
	const { close, currentData } = props;
	const { loading, postGlobalTree } = props.global;
	const { loadingAdd } = props.testRuleLayout;
	const [form] = Form.useForm();
	React.useEffect(() => {
		props.getGlobalPostTreeAction();
	}, []);
	React.useEffect(() => {
		if (currentData) {
			form.setFieldsValue({
				...currentData,
				examType: currentData.examType?.split(',')
			});
		}
	}, [currentData]);
	const submit = values => {
		const actionStr =
			currentData ? 'editExamlayoutsAction' : 'addExamlayoutsAction';
		props[actionStr]({
			...values,
			examType: values.examType?.join(','),
			id: currentData?.id,
			version: currentData?.version
		}).then(resp => {
			if (resp.success) {
				context.message, success('操作成功');
				close(true);
			}
		});
	};
	return (
		<Modal
			open
			title={currentData ? '编辑考试规则' : '新增考试规则'}
			maskClosable={false}
			okButtonProps={{
				loading: loadingAdd
			}}
			onOk={() => form.submit()}
			onCancel={() => close()}
		>
			<Spin spinning={loading}>
				<Form
					form={form}
					layout='vertical'
					style={{
						padding: 20
					}}
					onFinish={values => submit(values)}
				>
					<Form.Item
						name="postCode"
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
							key={postGlobalTree.length}
							style={{
								width: '100%'
							}}
							treeData={dealTreeParentDisabledStyle(postGlobalTree)}
							fieldNames={{
								label: 'postName',
								value: 'postCode'
							}}
							placeholder="请选择"
						/>
					</Form.Item>
					<Form.Item
						name="examType"
						label="考试方式"
						rules={[
							{
								required: true,
								message: '请选择考试方式'
							}
						]}
					>
						<Select
							allowClear
							mode="multiple"
							placeholder="请选择"
						>
							<Select.Option value="THEORY">理论考试</Select.Option>
							<Select.Option value="OPERATION">实操考试</Select.Option>
						</Select>
					</Form.Item>
					<Form.Item
						required
						name="layoutName"
						label="规则名称"
						rules={[
							{
								required: true
							}
						]}
					>
						<Input
							allowClear
							maxLength={30}
							placeholder="请输入"
						/>
					</Form.Item>
					<Form.Item
						required
						name="layoutCode"
						label="规则编码"
						rules={[
							{
								required: true,
								validator: (_, text) => rule(text, '规则编码')
							}
						]}
					>
						<Input
							allowClear
							maxLength={30}
							placeholder="请输入"
						/>
					</Form.Item>
				</Form>
			</Spin>
		</Modal>
	);
};
export default Connect([NS_GLOBAL, NS_TEST_RULE_LAYOUT], true)(AddRuleModal);
