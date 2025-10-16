import React from 'react';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { DoubleRightOutlined } from '@ant-design/icons';
import { Button, Descriptions, Empty, Image, Space, Tabs } from 'antd';

import { NS_CHEAT_REPORTING } from '~/enumerate/namespace';

import HandleModal from '../components/HandleModal';

import './index.less';

const Detail = props => {
	const { outCheatCollectId = '' } = tools.routerParamQuery();
	const { outCheatInfoAction } = props;
	const { loading, outCheatInfoList } = props.cheatReporting;
	const [currentData, setCurrentData] = React.useState(null);
	const [toggleList, setToggleList] = React.useState([]);
	const getDetailList = params => {
		tools.routerParamMerge(params).then(() => {
			outCheatInfoAction(tools.routerParamQuery()).then(resp => {
				if (resp.success) {
					const toggle = [];
					resp.data.forEach(v => {
						toggle.push({
							id: v.id,
							showMore: false
						});
					});
					setToggleList(toggle);
				}
			});
		});
	};
	React.useEffect(() => {
		if (outCheatCollectId) {
			getDetailList({
				outCheatCollectId,
				todoStatus: 'FALSE'
			});
		}
	}, [outCheatCollectId]);
	const TodoInfoContent = ({ id, detail, index }) => {
		const checkboxList = [
			{
				value: 'A',
				txt: '携带规定以外的物品、资料进入考场或未放在指定位置的'
			},
			{
				value: 'B',
				txt: '考生进入考场后，未在指定考位考试，监考员给予劝诫仍不服从的'
			},
			{
				value: 'C',
				txt: '在考试过程中，传、接物品,更换考位,擅自离开考场的'
			},
			{
				value: 'D',
				txt: '考试时间开始前，或考试规定时间外进行考试的'
			},
			{
				value: 'E',
				txt: '在考试过程中旁窥、交头接耳、互打暗号或手势的'
			},
			{
				value: 'F',
				txt: '在考场禁止的范围内，喧哗、吸烟，不服从监考员、考评员管理，影响考场秩序的'
			},
			{
				value: 'G',
				txt: '通知考生参加考试后，经考试工作人员催促，仍不参加考试的'
			},
			{
				value: 'H',
				txt: '以伪造证件、证明、准考证及其他、相关材料获得考试资格或考试成绩，或者由他人冒名代替考试、代替他人考试或协助他人作弊的'
			},
			{
				value: 'I',
				txt: '夹带、查看与考试有关文字资料和电子资料，或者抄袭他人答案或者同意、默许、帮助他人抄袭的'
			},
			{
				value: 'J',
				txt: '在考试过程中使用通讯设备或具备无线信号接收功能的电子设备，以及具有信息存储、读取功能的电子产品的'
			},
			{
				value: 'K',
				txt: '通过考场内外串通获取或者试图获取考试试题或答案的'
			},
			{
				value: 'L',
				txt: '在考位、设备、评分表等位置标注相关信息，为本人或他人作弊提供条件的'
			},
			{
				value: 'M',
				txt: '窃取考试密码，在考试时间、考场区域之外进行考试的;16.□故意损毁考试设备、考试材料，销毁考试资料的'
			},
			{
				value: 'N',
				txt: '模仿实操考评员笔迹，篡改、伪造实操评分表，修改成绩分数的'
			},
			{
				value: 'O',
				txt: '威胁、侮辱、诽谤、诬陷巡考员、监考员考评员、考试点工作人员或其他考生的;19.口将理论考题、实操考题拍照、截屏，或录像考试过程，将考试秘密带出考场的'
			},
			{
				value: 'P',
				txt: '考试过程中有贿赂、舞弊等不正当手段的,本次考试成绩无效'
			},
			{
				value: 'Q',
				txt: '其他严重的违纪行为的，请在备注栏中详细描述'
			}
		];
		const isShow = toggleList.find(v => v.id === id)?.showMore;
		return (
			<div
				key={detail.id}
				style={{
					display:
						index > 0 ?
							isShow ? ''
							:	'none'
						:	''
				}}
				className="item"
			>
				<div className="content">
					<div>
						违规内容：
						{detail.illegalContent
							?.split(',')
							.map(v => checkboxList.find(v2 => v2.value === v)?.txt)
							.join('、')}
					</div>
					<div>其它说明：{detail.remarks}</div>
					<Space
						style={{
							marginBottom: 16
						}}
					>
						{detail?.urls.split(',')?.map(v => (
							<Image
								alt=""
								src={v}
								width={120}
							/>
						))}
					</Space>
				</div>
				<div className="footer">
					<Descriptions column={3}>
						<Descriptions.Item
							label="上报人"
							style={{
								paddingBottom: 0
							}}
						>
							{detail.informantName}
						</Descriptions.Item>
						<Descriptions.Item
							label="上报时间"
							style={{
								paddingBottom: 0
							}}
						>
							{detail.informantTime}
						</Descriptions.Item>
						<Descriptions.Item
							label="作弊性质"
							style={{
								paddingBottom: 0
							}}
						>
							{detail.type === 'SERIOUSNESS' && (
								<div className="font-color-global-red">严重</div>
							)}
							{detail.type === 'NORMAL' && (
								<div className="font-color-global-orange">一般</div>
							)}
						</Descriptions.Item>
					</Descriptions>
				</div>
			</div>
		);
	};
	const TodoItem = React.useCallback(
		({ item, type }) => {
			const showMore = toggleList.find(v => v.id === item.id)?.showMore;
			return (
				<div className="cheat-card-container">
					<div className="info">
						<div className="info-content">
							<Descriptions column={3}>
								<Descriptions.Item label="科目">
									{item.subjectName}
								</Descriptions.Item>
								<Descriptions.Item label="上报次数">
									{item.times}
								</Descriptions.Item>
								<Descriptions.Item label="考试时间">
									<div>
										<div>{item.examStartTime}</div>
										<div>{item.examEndTime}</div>
									</div>
								</Descriptions.Item>
								<Descriptions.Item label="考点">
									{item.examPoints}
								</Descriptions.Item>
								<Descriptions.Item label="考场">
									{item.examRoom}
								</Descriptions.Item>
							</Descriptions>
						</div>
						{tools.routerParamQuery().todoStatus === 'FALSE' && (
							<Button
								type="primary"
								loading={loading}
								onClick={() => setCurrentData(item)}
							>
								立即处理
							</Button>
						)}
					</div>
					{type === 'TRUE' && (
						<div className="handle-items">
							<div className="handle-item">
								处理结果：
								{item.status === 'FALSE' && (
									<div className="font-color-global-red">无效</div>
								)}
								{item.status === 'TRUE' && (
									<div className="font-color-global-green">有效</div>
								)}
							</div>
							<div className="handle-item">处理说明：{item.instructions}</div>
						</div>
					)}
					<div className="desc-items">
						{item.detailList?.map((v, index) => (
							<TodoInfoContent
								id={item.id}
								index={index}
								detail={v}
							/>
						))}
						{item.detailList?.length > 1 && (
							<div
								style={{
									display: 'flex',
									justifyContent: 'center'
								}}
							>
								<Button
									type="link"
									icon={<DoubleRightOutlined rotate={!showMore ? 90 : 270} />}
									onClick={() =>
										setToggleList(list =>
											list.map(v => {
												if (v.id === item.id) {
													return {
														...v,
														showMore: !v.showMore
													};
												} else {
													return v;
												}
											})
										)
									}
								>
									{showMore ? '收起更多' : '查看更多'}
									（共{item.detailList.length}条）
								</Button>
							</div>
						)}
					</div>
				</div>
			);
		},
		[loading, toggleList, outCheatInfoList, tools.routerParamQuery().todoStatus]
	);
	return (
		<div className="cheat-container">
			<h2
				style={{
					fontWeight: 600
				}}
			>
				作弊上报处理
			</h2>
			<Tabs
				items={[
					{
						label: '待处理',
						key: 'FALSE'
					},
					{
						label: '已处理',
						key: 'TRUE'
					}
				]}
				activeKey={tools.routerParamQuery().todoStatus}
				onTabClick={key =>
					getDetailList({
						todoStatus: key
					})
				}
			/>
			<div className="items-container">
				<div className="cheat-items-map-container">
					{outCheatInfoList.length > 0 ?
						outCheatInfoList.map(v => (
							<TodoItem
								item={v}
								type={tools.routerParamQuery().todoStatus}
							/>
						))
					:	<Empty />}
				</div>
			</div>
			{currentData && (
				<HandleModal
					close={reload => {
						if (reload) {
							getDetailList();
						}
						setCurrentData(null);
					}}
					currentData={currentData}
				/>
			)}
		</div>
	);
};
export default Connect([NS_CHEAT_REPORTING], true)(Detail);
