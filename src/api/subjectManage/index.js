import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

// 订单列表
export const getSubjectListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/subjects',
	'subjectList: [] | res.data & totalCount: 0 | res.totalCount'
);
export const subjectsAddAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/subjects'
);
export const subjectsEditAction = declareRequest(
	'loading',
	'Put > @/exam-manage/admin/subjects'
);
export const subjectsDeleteAction = declareRequest(
	'loading',
	'Delete > @/exam-manage/admin/subjects > id'
);
