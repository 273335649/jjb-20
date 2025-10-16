import React from 'react';

import { HistoryOutlined, WarningOutlined } from '@ant-design/icons';
import { Button, Checkbox, message, Modal, Space } from 'antd';

const SubmitModal = ({ showTime, handleCancel, notAnswered, onSubmit }) => {
	const [messageApi, contextHolder] = message.useMessage();
	const [checked, setChecked] = React.useState(false);
	const onChange = e => {
		console.log(`checked = ${e.target.checked}`);
		setChecked(e.target.checked);
	};
	const modeSubmit = () => {
		if (notAnswered > 0) {
			if (checked) {
				onSubmit && onSubmit();
			} else {
				messageApi.open({
					type: 'warning',
					content: '未确认勾选'
				});
			}
		} else {
			onSubmit && onSubmit();
		}
	};
	const format = time => (parseInt(time) > 0 ? time : '00');
	return (
		<Modal
			open
			onOk
			title={
				<div
					style={{
						fontSize: '20px',
						fontWeight: 'bold',
						color: '#0B80FF',
						textAlign: 'center',
						marginBottom: '30px'
					}}
				>
					<HistoryOutlined /> 距离考试结束还有
				</div>
			}
			footer={() =>
				notAnswered > 0 ?
					[
						<div
							style={{
								textAlign: 'center'
							}}
						>
							<Checkbox onChange={onChange}>
								我已知晓存在未答题单元并自愿放弃答题
							</Checkbox>
						</div>
					]
				:	null
			}
			onOk
			onCancel={() => handleCancel && handleCancel()}
		>
			<div
				style={{
					marginBottom: '30px'
				}}
				className="time-container-itme"
			>
				<span>{format(showTime.hours)}</span>:
				<span>{format(showTime.minutes)}</span>:
				<span>{format(showTime.seconds)}</span>
			</div>

			<div
				style={{
					color: '#FF4547',
					fontSize: '16px',
					textAlign: 'center',
					marginTop: '30px',
					marginBottom: '30px'
				}}
			>
				<WarningOutlined /> 您还有{notAnswered}题未作答，是否继续完成作答？
			</div>

			<Space
				style={{
					display: 'flex',
					justifyContent: 'center',
					marginBottom: '30px'
				}}
			>
				<Button
					type="primary"
					onClick={() => modeSubmit()}
				>
					确认提交
				</Button>
				<Button
					type="primary"
					onClick={() => handleCancel && handleCancel()}
				>
					继续作答
				</Button>
			</Space>
			{contextHolder}
		</Modal>
	);
};
export default SubmitModal;
