import React from 'react';
import Search from 'antd/es/input/Search';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Spin, Tree, Modal } from 'antd';
import {
	DeleteOutlined,
	EditOutlined,
	PlusCircleOutlined
} from '@ant-design/icons';

import { InjectContext } from '~/enumerate/context';
import { NS_QUESTION_MANAGE } from '~/enumerate/namespace';

const SearchTypeTree = props => {
	const context = React.useContext(InjectContext);
	const { loading, typeTreeInfo } = props.questionManage;
	const { textState, setTextState, toggleTypeModal } = props;
	React.useEffect(() => {
		if (!window.sessionStorage.getItem('expandkeys')) {
			window.sessionStorage.setItem('expandkeys', '["0"]'); // 页面首次加载完成展示全部根节点
		}
		getPostTree();
	}, []);
	const getPostTree = text => {
		props.getTypeTreeAction({
			typeName: text
		});
		setTextState(text);
	};
	const handleExpand = keys => {
		if (keys.length) {
			window.sessionStorage.setItem('expandkeys', JSON.stringify(keys));
		} else {
			window.sessionStorage.removeItem('expandkeys');
		}
		setTextState(text => {
			return new String(text);
		}); // 更新页面
	};
	const deleteById = id => {
		Modal.confirm({
			title: '提示',
			content:
				'确定删除选中的记录？当前分类下若有数据，则删除该分类及里面包括的所有数据',
			okButtonProps: {
				loading
			},
			onOk: () => {
				props
					.deleteTypeTreeAction({
						id
					})
					.then(resp => {
						if (resp.success) {
							props.getTypeTreeAction({
								typeName: textState
							});
							context.message.success('删除成功');
						}
					});
			}
		});
	};
	return (
		<div className="tree-node-container" style={props.style?props.style:{}}>
			<Spin spinning={loading}>
				<Search
					allowClear
					style={{
						marginBottom: 8
					}}
					placeholder="搜索分类名称"
					onSearch={text => getPostTree(text)}
				/>
				<Tree
					treeData={[
						{
							id: '0',
							typeName: '全部',
							childrenList: typeTreeInfo
						}
					]}
					fieldNames={{
						title: 'typeName',
						key: 'id',
						children: 'childrenList'
					}}
					titleRender={record => (
						<div className="tree-item-node-container">
							<div className="name">{record.typeName}</div>
							<div className="btn">
								<PlusCircleOutlined
									onClick={e => {
										e.stopPropagation();
										toggleTypeModal(record, true, 'add');
									}}
								/>
								<EditOutlined
									onClick={e => {
										e.stopPropagation();
										toggleTypeModal(record, true, 'edit');
									}}
								/>
								<DeleteOutlined
									onClick={e => {
										e.stopPropagation();
										deleteById(record.id);
									}}
								/>
							</div>
						</div>
					)}
					expandedKeys={JSON.parse(
						window.sessionStorage.getItem('expandkeys') || '[]'
					)}
					selectedKeys={[tools.routerParamQuery().typeId]}
					onExpand={keys => handleExpand(keys)}
					onSelect={keys => {
						props.onSelect(keys[0]);
					}}
				/>
			</Spin>
		</div>
	);
};
export default Connect([NS_QUESTION_MANAGE], true)(SearchTypeTree);
