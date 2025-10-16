import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const getPostTreeAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/posts',
	'postTree: [] | res.data'
);

//新增测评应用岗位管理
export const addPostAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/posts'
);

//更新测评应用岗位管理
export const editPostAction = declareRequest(
	'loading',
	'Put > @/exam-manage/admin/posts'
);
export const deletePostAction = declareRequest(
	'loading',
	'Delete > @/exam-manage/admin/posts > id'
);
