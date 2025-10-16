import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Form, InputNumber, message, Modal, Radio, Tooltip } from 'antd';

import { NS_GLOBAL } from '~/enumerate/namespace';

const SendModal = props => {
	const { subjectscoreDetail } = props.global;
	const [form] = Form.useForm();
	const [timesType, setTimesType] = React.useState(1);
	const [type, setType] = React.useState(1);
	React.useEffect(() => {
		props.subjectscoreDetailAction().then(resp => {
			if (resp.success) {
				setTimesType(['2', 2].includes(resp.data?.timesType) ? 2 : 1);
				setType(['2', 2].includes(resp.data?.sendType) ? 2 : 1);
				form.setFieldsValue({
					sendType: [2, '2'].includes(resp.data?.sendType) ? 2 : 1,
					timesType:
						(['2', 2].includes(resp.data?.timesType) ? 2 : 1) === 2 ?
							-1
						:	resp.data?.times || 1,
					times: resp.data?.times
				});
			}
		});
	}, []);
	const submit = values => {
		values.times = timesType === 1 ? values.timesType : values.times;
		values.timesType = timesType;
		props.subjectscoreSendAction(values).then(resp => {
			if (resp.success) {
				message.success('设置成功');
				props.close();
			}
		});
	};
	return (
		<Modal
			open
			width={520}
			title="推送配置"
			okButtonProps={{
				loading: props.global.loading
			}}
			onOk={() => form.submit()}
			onCancel={() => props.close()}
		>
			<Form
				form={form}
				labelCol={{
					span: 6
				}}
				onFinish={values => submit(values)}
			>
				<Form.Item
					required
					name="sendType"
					label={
						<>
							<div
								style={{
									marginRight: 5
								}}
							>
								成绩推送
							</div>
							<Tooltip
								title={
									<div>
										<div>
											手动推送：指用户需要主动点击推送操作，才能将学员成绩推送至考务应用。
										</div>
										<div>
											自动推送：指系统将成绩状态为正常的数据自动推送至考务应用，无需主动操作，当自动推送失败后可进行手动推送处理。
										</div>
									</div>
								}
								placement="left"
							>
								<QuestionCircleOutlined />
							</Tooltip>
						</>
					}
				>
					<Radio.Group onChange={e => setType(e.target.value)}>
						<Radio value={1}>手动推送</Radio>
						<Radio value={2}>自动推送</Radio>
					</Radio.Group>
				</Form.Item>
				{type === 2 && (
					<>
						<Form.Item
							name="timesType"
							label={
								<>
									<div
										style={{
											marginRight: 5
										}}
									>
										自动推送次数
									</div>
									<Tooltip
										title="设置自动推送轮询次数，在自动推送失败后进行重新推送，最多不超过5次。"
										placement="left"
									>
										<QuestionCircleOutlined />
									</Tooltip>
								</>
							}
						>
							<Radio.Group
								onChange={e => setTimesType(e.target.value === -1 ? 2 : 1)}
							>
								<Radio value={1}>1次</Radio>
								<Radio value={2}>2次</Radio>
								<Radio value={3}>3次</Radio>
								<Radio value={-1}>自定义</Radio>
							</Radio.Group>
						</Form.Item>
						{timesType === 2 && (
							<Form.Item
								name="times"
								label="自定义推送次数"
								rules={[
									{
										required: true,
										message: '请输入推送次数'
									}
								]}
								initialValue={subjectscoreDetail.times}
							>
								<InputNumber
									allowClear
									min={1}
									max={5}
									precision={0}
									addonAfter="次"
								/>
							</Form.Item>
						)}
					</>
				)}
			</Form>
		</Modal>
	);
};
export default Connect([NS_GLOBAL], true)(SendModal);
