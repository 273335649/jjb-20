import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const getCheatListAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/outCheatCollect',
	'cheatList: [] | res.data & totalCount: 0 | res.totalCount'
);
export const outCheatInfoAction = declareRequest(
	'loading',
	'Get > /exam-manage/admin/outCheatInfo',
	'outCheatInfoList: [] | res.data'
);
export const handleCheatAction = declareRequest(
	'loading',
	'Post > @/exam-manage/admin/outCheatInfo/handle'
);
