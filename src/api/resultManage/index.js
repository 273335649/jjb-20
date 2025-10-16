import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const getResultManageAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/studentScore',
	'resultList: [] | res.data & totalCount: 0 | res.totalCount'
);
export const studentSubjectScoreAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/studentSubjectScore',
	'studentSubjectList: [] | res.data & totalCount: 0 | res.totalCount'
);
export const studentDetailAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/students > id',
	'studentDetail: {} | res.data'
);
export const sendExamAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/studentScore/send > id'
);

export const sendExamActionBatch = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/studentScore/batch-send'
);


export const getExamInfo = declareRequest(
	'loading',
	'Get > /exam-manage/admin/info/list/by/studentId > id',
	'infoDetail: {} | res'
);

//  查询人脸识别日志列表
export const getFaceLog = declareRequest(
	'loading',
	'Get > /exam-manage/log/list/by/studentId > studentId',
	'faceLogList: [] | res.data'
);

// 初始化考生成绩
export const deleteResult = declareRequest(
	'loading',
	'Get > /exam-manage/admin/studentScore/init-student-score > id',
);

// 修改日志
export const verifyLog = declareRequest(
	'loading',
	'Put > @/exam-manage/log/update-log',
);

// 删除日志
export const deleteLog = declareRequest(
	'loading',
	'Delete > /exam-manage/log/delete-log > id',
);