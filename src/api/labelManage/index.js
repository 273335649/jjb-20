import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

// 【2.0.0】 查询标签管理列表树
export const labelPageAction = declareRequest(
  'loading',
  'Get > /res/web/labels/getTree',
  'dataSource: [] | res.data || []'
);

// 【2.0.0】新增标签管理
export const addLabelAction = declareRequest(
  'confirmLoading',
  'Post > @/res/labels/manage'
);

// 【2.0.0】修改标签管理
export const editLabelAction = declareRequest(
  'confirmLoading',
  'Put > @/res/labels/manage'
);

// 【2.0.0】修改标签管理
export const deleteLabelAction = declareRequest('Delete > @/res/labels/manage');

// 【2.0.0】 查询标签分类管理列表
export const typePageAction = declareRequest(
  'typeLoading',
  'Get > /res/typeManage',
  'typeData: [] | res.data || []'
);

// 【2.0.0】新增标签分类管理
export const addTypeAction = declareRequest(
  'confirmLoading',
  'Post > @/res/typeManage'
);

// 【2.0.0】修改标签分类管理
export const editTypeAction = declareRequest(
  'confirmLoading',
  'Put > @/res/typeManage'
);

// 【2.0.0】删除标签分类管理（多个）
export const deleteTypeAction = declareRequest('Delete > @/res/typeManage/ids');

// 【2.0.0】标签分类排序
export const typeSortAction = declareRequest('Post > @/res/typeManage/sort');

// 【2.0.0】 查询层级结构
export const findLabelNavAction = declareRequest(
  'Get > /res/labels/manage/hierarchy/{id}'
);
