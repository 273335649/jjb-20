import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Form, Input, Modal } from 'antd';

import { InjectContext } from '~/enumerate/context';
import { NS_POST_MANAGE } from '~/enumerate/namespace';

function rule(text) {
	// const reg = /^[^0-9]/; // 数字开头
	const reg2 = /^\S+$/; // 空格
	const reg3 = /[\u4e00-\u9fa5]/; // 中文
	if (!text) {
		return Promise.reject('请输入属性编码');
	}
	// if (!reg.test(text)) {
	//   return Promise.reject('属性编码不能以数字开头');
	// }
	if (!reg2.test(text)) {
		return Promise.reject('属性编码不能有空格');
	}
	if (reg3.test(text)) {
		return Promise.reject('属性编码不能有中文');
	}
	return Promise.resolve();
}
// 岗位设置弹窗
const SetPostModal = props => {
	const context = React.useContext(InjectContext);
	const [form] = Form.useForm();
	const { close, addType, currentData } = props;
	const { loading } = props.postManage;
	const onOk = values => {
		const actionStr = currentData ? 'editPostAction' : 'addPostAction';
		props[actionStr]({
			...values,
			id: currentData?.id || null,
			parentId:
				addType ? addType
				: currentData ? currentData.parentId
				: 0
		}).then(resp => {
			if (resp.success) {
				context.message.success(currentData ? '编辑成功' : '添加成功');
				close(true);
			}
		});
	};
	React.useEffect(() => {
		if (currentData) {
			form.setFieldsValue(currentData);
		}
	}, [currentData]);
	const title = currentData ? '编辑属性' : '新增属性';
	return (
		<Modal
			open
			title={title}
			maskClosable={false}
			okButtonProps={{
				loading
			}}
			onOk={() => form.submit()}
			onCancel={() => close()}
		>
			<Form
				form={form}
				style={{
					padding: 20
				}}
				onFinish={values => onOk(values)}
				layout='vertical'
			>
				<Form.Item
					name="postName"
					label="属性名称"
					rules={[
						{
							required: true
						}
					]}
				>
					<Input
						allowClear
						maxLength={30}
						placeholder="请输入属性名称"
					/>
				</Form.Item>
				<Form.Item
					name="postCode"
					label="属性编码"
					rules={[
						{
							required: true,
							validator: (_, text) => rule(text)
						}
					]}
				>
					<Input
						allowClear
						maxLength={30}
						placeholder="请输入属性编码"
					/>
				</Form.Item>
			</Form>
		</Modal>
	);
};
export default Connect([NS_POST_MANAGE], true)(SetPostModal);
