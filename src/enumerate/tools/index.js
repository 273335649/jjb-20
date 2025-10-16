/**
 * @description 将树形结构的父级设为不可选择
 * @param data
 * @param childrenKey
 * @returns {*[]}
 */
export function dealTreeParentDisabled(data, childrenKey = 'children') {
	const newData = [...data];
	const loop = data => {
		data.forEach(item => {
			if (item[childrenKey] && item[childrenKey].length) {
				item.selectable = false;
				loop(item[childrenKey]);
			}
		});
	};
	loop(newData);
	return newData;
}

/**
 * @description 将树形结构的父级设为禁用状态
 * @param data
 * @param childrenKey
 * @returns {*[]}
 */
export function dealTreeParentDisabledStyle(data, childrenKey = 'children') {
	const newData = [...data];
	const loop = data => {
		data.forEach(item => {
			if (item[childrenKey] && item[childrenKey].length) {
				item.disabled = true;
				loop(item[childrenKey]);
			}
		});
	};
	loop(newData);
	return newData;
}

/**
 * @description 下载文件
 * @param url 下载地址
 * @param fileName 文件名称
 */
export const downloadFile=(url,fileName)=>{
	const xhr = new XMLHttpRequest()
	xhr.open('get',url);
	// 把请求类型设置为 blob
	xhr.responseType = 'blob';
	xhr.send();
	xhr.onload = function(sues){
		const data = xhr.response;
		// 把请求回来的blob数据 转为 blob 本地路径 进行下载 这个样不会出现跨域问题
		const imgurl  =URL.createObjectURL(data)
		const elemtA = document.createElement('a');
		// 创建一个 单击事件
		let event = new MouseEvent('click')
		elemtA.setAttribute('download',fileName);
		elemtA.setAttribute('href',imgurl);
		// 执行单击方法  这里调用此方法就可触发
		elemtA.dispatchEvent(event);
	}
}

export function treeDisabledParentNode(tree) {
	const i = [];
	for (const item of tree) {
		if (Array.isArray(item.children) && item.children.length) {
			item.disabled = true;
			item.children = treeDisabledParentNode(item.children);
			i.push(item);
		} else {
			item.disabled = false;
			i.push(item);
		}
	}
	return i;
}

/**
 * 获取数组真值
 * @param list
 * @return {list[]}
 * ### 示例
 * ``` JavaScript
 * getArrayTruthValues([1,null,'',1,NaN,3,undefined,null]) // [1,1,2]
 * getArrayTruthValues([null,'',NaN,undefined,null]) // []
 * ```
 */
export const getArrayTruthValues = list => list.filter(Boolean);


/**
 * 设置默认值（仅媒体资源生效）
 * @param {any} defaultValue 默认值
 */
export function setDefaultValue(defaultValue) {
	return defaultValue || undefined;
}

/**
 * 通用表单配置生成器（结合 useMemo 使用）
 * @param {object} defaultValue 默认配置
 * @param {any} override 额外逻辑（如年份 THIS_YEAR 特殊处理）
 */
export function getFieldConfig(defaultValue, override) {
	return {
		disabled: override?.disabled,
		defaultValue: setDefaultValue(
			override?.value ?? defaultValue
		)
	};
}

export const treeTool = {
	/**
	 * @description 将树形结构的父级设为不可选择
	 * @param data
	 * @param childrenKey
	 * @returns {*[]}
	 */
	dealTreeParentDisabled(data, childrenKey = 'children') {
		const newData = [...data];
		const loop = data => {
			data.forEach(item => {
				if (item[childrenKey] && item[childrenKey].length) {
					item.selectable = false;
					loop(item[childrenKey]);
				}
			});
		};
		loop(newData);
		return newData;
	},
	/**
	 * @description 将树形结构的父级设为禁用状态
	 * @param data
	 * @param childrenKey
	 * @returns {*[]}
	 */
	dealTreeParentDisabledStyle(data, childrenKey = 'children') {
		const newData = [...data];
		const loop = data => {
			data.forEach(item => {
				if (item[childrenKey] && item[childrenKey].length) {
					item.disabled = true;
					loop(item[childrenKey]);
				}
			});
		};
		loop(newData);
		return newData;
	},
	_flat(tree) {
		if (!tree && !Array.isArray(tree)) {
			return [];
		}
		return tree.reduce((result, item) => {
			const { children, ...rest } = item;
			return result.concat(
				rest,
				Array.isArray(children) ? this._flat(children) : []
			);
		}, []);
	},
	_filterNode(tree, func) {
		return tree
			.map(node => ({
				...node
			}))
			.filter(node => {
				if (node.children && node.children.length) {
					node.children = this.filterNode(node.children, func);
				}
				return func(node) || (node.children && node.children.length);
			});
	},
	/**
	 * 树筛选
	 */
	filterNode(tree, func) {
		return this._filterNode(tree, func);
	},
	/** 树查找 */
	findNode(tree, func) {
		return this._flat(tree).filter(func);
	},
	/** 扁平化 */
	flat(tree) {
		return this._flat(tree);
	},
	/** 向节点前插入 */
	insertBefore(tree, node, data) {},
	/** 向节点后插入 */
	insertAfter(tree, node, data) {},
	/** 修改树节点 */
	updateNode() {},
	/** 树删除 */
	deleteNode(tree, func) {},
	/** 根据id查找节点 */
	findParentIdsById(tree, id) {
		return this._flat(tree).find(item => item.id === id)?.parentIds?.split(',')?.filter(Boolean) || [];
	}
};

export function revolvePage(dataSource, nextStep) {
	const pageIndex = tools.routerParamQuery().pageIndex;
	if ((dataSource || []).length === 0 && pageIndex !== '1') {
		tools
			.routerParamMerge({
				...tools.routerParamQuery(),
				pageIndex: parseInt(pageIndex) - 1
			})
			.then(() => nextStep());
	}
}