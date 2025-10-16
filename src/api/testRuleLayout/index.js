import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const getExamRuleListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/examlayouts',
	'testRuleList: [] | res.data & totalCount: 0 | res.totalCount'
);
export const addExamlayoutsAction = declareRequest(
	'loadingAdd',
	'Post > @/exam-manage/admin/examlayouts'
);
export const editExamlayoutsAction = declareRequest(
	'loadingAdd',
	'Put > @/exam-manage/admin/examlayouts'
);
export const statusExamlayoutsAction = declareRequest(
	'loading',
	'Patch > @/exam-manage/admin/examlayouts'
);
export const deleteExamlayoutsAction = declareRequest(
	'loading',
	'Delete > /exam-manage/admin/examlayouts > id'
);
export const getExamRuleConfigAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/examlayouts/config-rule > id',
	'examRuleConfigDetail: {} | res.data'
);
export const getSubjectsListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/subjects/list',
	'subjectList: [] | res.data'
);
export const setExamRuleConfigAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/examlayouts/config-rule'
);
