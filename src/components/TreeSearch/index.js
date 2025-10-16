import React from 'react';
import Search from 'antd/es/input/Search';

import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Spin, Tree } from 'antd';

import { NS_GLOBAL } from '~/enumerate/namespace';

import './index.less';

function highlightChar(selector, charToHighlight, color) {
	const element = document.querySelector(selector);
	const text = element.innerText;
	const highlightedText = text
		.split('')
		.map(char => {
			if (charToHighlight.indexOf(char) !== -1) {
				return `<span class="highlight" style="color: ${color};">${char}</span>`;
			}
			return char;
		})
		.join('');
	element.innerHTML = highlightedText;
}
const TreeSearch = props => {
	const [tree, setTree] = React.useState([]);
	const getPostTree = text => {
		props
			.getGlobalPostTreeAction({
				keyWords: text
			})
			.then(resp => {
				if (resp.success) {
					setTree(resp.data);
					if (text) {
						setTimeout(() => {
							resp.data.forEach(v => {
								highlightChar('#' + 'id-' + v.id, text, 'red');
							});
						}, 200);
					}
				}
			});
	};
	const handleExpand = keys => {
		if (keys.length) {
			window.sessionStorage.setItem('expandkeys', JSON.stringify(keys));
		} else {
			window.sessionStorage.removeItem('expandkeys');
		}
		setTree(tree => [...tree]); // 更新页面
	};
	React.useEffect(() => {
		getPostTree();
		return () => {
			window.sessionStorage.removeItem('expandkeys');
		};
	}, []);
	return (
		<div className="tree-node-container" style={props.style?props.style:{}}>
			<Spin spinning={props.global.loading}>
				<Search
					allowClear
					style={{
						marginBottom: 8
					}}
					placeholder="搜索分类名称"
					onSearch={text => getPostTree(text)}
				/>
				<Tree
					treeData={tree}
					fieldNames={{
						title: 'postName',
						key: 'postCode'
					}}
					titleRender={record => (
						<span id={'id-' + record.id}>{record.postName}</span>
					)}
					expandedKeys={JSON.parse(
						window.sessionStorage.getItem('expandkeys') || '[]'
					)}
					selectedKeys={[tools.routerParamQuery().postCode]}
					onExpand={keys => handleExpand(keys)}
					onSelect={keys => props.onSelect(keys[0])}
				/>
			</Spin>
		</div>
	);
};
export default Connect([NS_GLOBAL], true)(TreeSearch);
