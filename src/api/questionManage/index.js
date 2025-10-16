import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const getTypeTreeAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/info/tree',
	'typeTreeInfo: [] | res.data'
);
export const addTypeTreeAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/info'
);
export const editTypeTreeAction = declareRequest(
	'loading',
	'Put > @/exam-manage/admin/info'
);
export const deleteTypeTreeAction = declareRequest(
	'loading',
	'Delete > @/exam-manage/admin/info > id'
);
export const getPaperListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/papers',
	'paperList: [] | res.data & paperTotal: 0 | res.totalCount'
);
export const addPaperTmpAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/papers'
);
export const editPaperTmpAction = declareRequest(
	'loading',
	'Put > @/exam-manage/admin/papers'
);
export const deletePaperTmpAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/papers/ids'
);
export const papersDetailAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/papers > id',
	'papersDetail: {} | res.data'
);
export const questionTeamAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/questionteam/list'
);
export const getListCategoryAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/questionteam/listCategory',
	'listCategory: [] | res.data'
);
export const getLabelListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/questionteam/listLabel',
	'listLabel: [] | res.data'
);
export const getQuestionSummaryInfoAction = declareRequest(
	'loading',
	'Get > /exam-manage/questions/questionSummaryInfo',
	'questionNumList: [] | res.data'
);
export const getUpdateAllTeamInfoAction = declareRequest(
	'loading',
	'Put > @/exam-manage/admin/questionteam/updateAllTeamInfo'
);

// 【v1.1.2】复制 /exam-manage/admin/papers/copy/{id}
export const copyPaperAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/papers/copy/{id}'
);
