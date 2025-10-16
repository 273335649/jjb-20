import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Form, Input, Modal } from 'antd';

import { InjectContext } from '~/enumerate/context';
import { NS_QUESTION_MANAGE } from '~/enumerate/namespace';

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
// 设置试卷类型
const SetPaperTypeModal = props => {
	const { close } = props;
	const { currentData, isTypeAdd } = props.state;
	const { loading } = props.questionManage;
	const context = React.useContext(InjectContext);
	const [form] = Form.useForm();
	const submit = values => {
		const actionStr =
			isTypeAdd === 'edit' ? 'editTypeTreeAction' : 'addTypeTreeAction';
		props[actionStr]({
			...values,
			id: isTypeAdd === 'edit' ? currentData?.id : null,
			sort: isTypeAdd === 'edit' ? currentData?.sort : null,
			version: isTypeAdd === 'edit' ? currentData?.version : null,
			parentId:
				isTypeAdd === 'edit' ? currentData?.parentId
				: currentData?.typeCode === '0' ? '0'
				: currentData?.id
		}).then(resp => {
			if (resp.success) {
				close(true);
				context.message.success('操作成功');
			}
		});
	};
	React.useEffect(() => {
		if (isTypeAdd === 'edit' && currentData) {
			form.setFieldsValue(currentData);
		}
	}, [isTypeAdd, currentData]);
	return (
		<Modal
			open
			title={isTypeAdd === 'edit' ? '编辑分类' : '新增分类'}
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
				<Form.Item
					label="上级分类"
					style={{
						marginLeft: 10
					}}
				>
					{isTypeAdd === 'edit' ?
						currentData?.parentName || '全部'
					:	currentData?.typeName}
				</Form.Item>
				<Form.Item
					name="typeName"
					label="分类名称"
					rules={[
						{
							required: true,
							message: '请输入分类名称'
						}
					]}
				>
					<Input
						allowClear
						maxLentgh={30}
						placeholder="请输入分类名称"
					/>
				</Form.Item>
				<Form.Item
					name="typeCode"
					label="分类编码"
					rules={[
						{
							required: true,
							validator: (_, text) => rule(text, '分类编码')
						}
					]}
				>
					<Input
						allowClear
						maxLentgh={30}
						placeholder="请输入分类名称"
					/>
				</Form.Item>
			</Form>
		</Modal>
	);
};
export default Connect([NS_QUESTION_MANAGE], true)(SetPaperTypeModal);
