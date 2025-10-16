import React from 'react';

import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { useSetState } from 'ahooks';
import { SearchOutlined, CloseOutlined } from '@ant-design/icons';
import {
  Flex,
  Form,
  Modal,
  Spin,
  Tabs,
  Tree,
  Button,
  Input,
  List,
  Empty
} from 'antd';

import { NS_LABEL_MANAGE } from '~/enumerate/namespace';

function SelectTags(props) {
  const {
    labelManage,
    onCancel,
    typePageAction,
    selectedKeys = [],
    selectedRows = [],
    labelPageAction,
    onOk: onOkProp
  } = props;
  const [state, setState] = useSetState({
    activeTab: undefined,
    selectedKeys: selectedKeys || [],
    selectedRows: selectedRows || [],
    keyWord: undefined,
    refreshKey: undefined
  });
  const {
    typeData = [],
    dataSource: treeData = [],
    loading: labelLoading
  } = labelManage;

  // 扁平化树
  const flattenTreeData = React.useCallback(nodes => {
    const list = [];
    const loop = arr => {
      arr.forEach(node => {
        list.push(node);
        if (node.children?.length) loop(node.children);
      });
    };
    loop(nodes);
    return list;
  }, []);

  // 删除单个 tag
  const removeTag = id => {
    setState(prev => ({
      selectedKeys: prev.selectedKeys.filter(k => k !== id),
      selectedRows: prev.selectedRows.filter(i => i.id !== id)
    }));
  };

  // 清空所有
  const clearAll = () => {
    setState({
      selectedKeys: [],
      selectedRows: []
    });
  };
  const onOk = () => {
    onOkProp({
      selectedKeys: state.selectedKeys,
      selectedRows: state.selectedRows
    });
  };
  React.useEffect(() => {
    typePageAction({
      classificationType: 'CUSTOM'
    });
  }, []);
  React.useEffect(() => {
    if (typeData.length > 0 && !state.activeTab) {
      setState({
        activeTab: typeData[0].id
      });
    }
  }, [typeData]);
  React.useEffect(() => {
    if (state.activeTab) {
      labelPageAction({
        labelTypeId: state.activeTab,
        keyWord: state.keyWord
      });
    }
  }, [state.activeTab, state.refreshKey]);
  const normalizeCheckedKeys = checkedKeys =>
    Array.isArray(checkedKeys) ? checkedKeys : checkedKeys?.checked || [];

  // 给 Tree 节点添加 disabled，非叶子节点不可选
  const setTreeNodeDisabled = nodes =>
    nodes.map(node => ({
      ...node,
      disabled: node.children?.length > 0,
      // 非叶子节点禁用
      children: node.children ? setTreeNodeDisabled(node.children) : undefined
    }));
  return (
    <Modal
      open
      centered
      destroyOnHidden
      title="选择标签"
      width={806}
      maskClosable={false}
      onOk={onOk}
      onCancel={onCancel}
    >
      <Flex gap={16}>
        <div
          style={{
            width: 500
          }}
        >
          <Form layout="inline">
            <Form.Item label="标签名称">
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="搜索标签"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    setState({
                      keyWord: e.target.value,
                      refreshKey: Date.now()
                    });
                  }
                }}
              />
            </Form.Item>
          </Form>

          <Tabs
            items={typeData.map(item => ({
              label: item.labelTypeName,
              key: item.id
            }))}
            activeKey={state.activeTab}
            onChange={key =>
              setState({
                activeTab: key
              })
            }
          />

          <Spin spinning={labelLoading}>
            <div
              style={{
                height: 400,
                overflow: 'auto'
              }}
            >
              {treeData.length === 0 ?
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="暂无数据"
                />
              : <Tree
                  checkable
                  treeData={setTreeNodeDisabled(treeData)} // 设置节点 disabled
                  fieldNames={{
                    key: 'id',
                    title: 'labelName'
                  }}
                  checkedKeys={state.selectedKeys.filter(k =>
                    flattenTreeData(treeData).some(node => node.id === k)
                  )}
                  onCheck={rawCheckedKeys => {
                    const checkedKeys = normalizeCheckedKeys(rawCheckedKeys);
                    setState(prev => {
                      const tabNodeIds = flattenTreeData(treeData).map(
                        n => n.id
                      );
                      const filteredKeys = prev.selectedKeys.filter(
                        k => !tabNodeIds.includes(k)
                      );
                      const newSelectedKeys = Array.from(
                        new Set([...filteredKeys, ...checkedKeys])
                      );
                      const mergedById = new Map();
                      prev.selectedRows.forEach(item => {
                        if (newSelectedKeys.includes(item.id))
                          mergedById.set(item.id, item);
                      });
                      flattenTreeData(treeData).forEach(item => {
                        if (newSelectedKeys.includes(item.id))
                          mergedById.set(item.id, item);
                      });
                      return {
                        selectedKeys: newSelectedKeys,
                        selectedRows: Array.from(mergedById.values())
                      };
                    });
                  }}
                />
              }
            </div>
          </Spin>
        </div>

        <div
          style={{
            width: 240
          }}
        >
          <Flex
            align="center"
            style={{
              marginBottom: 8
            }}
            justify="space-between"
          >
            <span>已选择（{state.selectedRows.length}）</span>
            <Button
              type="link"
              onClick={clearAll}
            >
              清空
            </Button>
          </Flex>
          <List
            style={{
              height: 454,
              overflow: 'auto'
            }}
            dataSource={state.selectedRows}
            renderItem={item => (
              <List.Item>
                <Flex
                  style={{
                    width: '100%',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingRight: 16
                  }}
                >
                  <span>{item.labelName}</span>
                  <CloseOutlined
                    style={{
                      color: '#999'
                    }}
                    onClick={() => removeTag(item.id)}
                  />
                </Flex>
              </List.Item>
            )}
          />
        </div>
      </Flex>
    </Modal>
  );
}
export default Connect([NS_LABEL_MANAGE], true)(SelectTags);
