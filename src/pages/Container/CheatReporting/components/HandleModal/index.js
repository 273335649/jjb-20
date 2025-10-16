import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Modal, Form, Radio, Input } from 'antd';

import { InjectContext } from '~/enumerate/context';
import { NS_CHEAT_REPORTING } from '~/enumerate/namespace';

const HandleModal = props => {
	const [form] = Form.useForm();
	const context = React.useContext(InjectContext);
	const { close, currentData } = props;
	const { loading } = props.cheatReporting;
	const submit = values => {
		props
			.handleCheatAction({
				...values,
				outCheatInfoIdList: currentData.detailList.map(v => v.id)
			})
			.then(resp => {
				if (resp.success) {
					context.message.success('操作成功');
					close(true);
				}
			});
	};
	return (
		<Modal
			open
			title="作弊上报处理"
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
					name="status"
					label="成绩是否有效"
					rules={[
						{
							required: true,
							message: '请选择成绩是否有效'
						}
					]}
				>
					<Radio.Group>
						<Radio value="FALSE">考生成绩无效</Radio>
						<Radio value="TRUE">考生成绩有效</Radio>
					</Radio.Group>
				</Form.Item>
				<Form.Item
					name="instructions"
					label="处理说明"
				>
					<Input.TextArea
						maxLength={100}
						placeholder="请输入"
					/>
				</Form.Item>
			</Form>
		</Modal>
	);
};
export default Connect([NS_CHEAT_REPORTING], true)(HandleModal);
