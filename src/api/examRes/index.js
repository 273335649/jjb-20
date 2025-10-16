import { http } from '@cqsjjb/jjb-common-lib';
import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

export const pageAction = declareRequest(
  'loading',
  'Get > /exam-manage/questions',
  'total: 0 | res.totalCount & dataSource: [] | res.data || []'
);
export const addAction = declareRequest(
  'confirmLoading',
  'Post > @/exam-manage/questions'
);
export const editAction = declareRequest(
  'confirmLoading',
  'Put > @/exam-manage/questions'
);
export const detailAction = declareRequest(
  'confirmLoading',
  'Get > /exam-manage/questions > id',
  'detail: {} | res.data || {}'
);
export const deleteAction = declareRequest(
  'confirmLoading',
  'Delete > /exam-manage/questions > id'
);

// 多个删除
export const deleteMultiAction = declareRequest(
  'confirmLoading',
  async params => {
    const res = await http.Delete(`/exam-manage/questions/ids?ids=${params.ids}`);
    return Promise.resolve(res);
  },
  () => ({
    confirmLoading: false
  })
);
// 【资源中心1.2.14: 1 】新增答题卡
export const addQuestionsAnswerAction = declareRequest(
  'addQuestionsAnswerLoading',
  'Post > @/exam-manage/questions/answer'
);
// 查询标签管理列表树-tree
export const labelListAction = declareRequest(
  'Get > /res/labels/list-tree',
  'labelList: [] | res.data || []'
);
// 【2.0.0】查询工种管理列表-分页
export const jobListAction = declareRequest(
  'Get > /res/JobType?pageIndex=1&pageSize=999&jobStatus=TRUE',
  'jobList: [] | res.data || []'
);
// 【资源中心1.2.14: 1 】编辑答题卡
export const editQuestionsAnswerAction = declareRequest(
  'addQuestionsAnswerLoading',
  'Put > @/exam-manage/questions/answer'
);
export const producerListAction = declareRequest(
  'Get > /res/teachers/list-teachers',
  'producerList: [] | res.data || []'
);
// 行业下拉
export const getIndustryListAction = declareRequest(
  'loading',
  'Get > /res/categorizes/page',
  'industryList: [] | res.data || []'
);
export const regionsAction = declareRequest(
  'Get > /res/resources/list-regions',
  'regions: [] | res.data || []'
);


// 【资源中心1.2.14: 1 】删除答题卡
export const removeQuestionsAnswerAction = declareRequest(
  'addQuestionsAnswerLoading',
  'Delete > /exam-manage/questions/answer/{id}'
);

// 【资源中心1.2.14: 2 】 查询答题卡
export const findQuestionsAnswerListAction = declareRequest(
  'findQuestionsAnswerListLoading',
  'Get > /exam-manage/questions/answer',
  'questionsAnswerList: [] | res.data || []'
);


export const getQuestionDetailAction = declareRequest(
  'supplierTreeLoading',
  'Get > /exam-manage/questions > id',
  'questionDetail: {} | res.data'
);

// 复制
export const copyAction = declareRequest(
  'confirmLoading',
  'Post > @/exam-manage/questions/ids'
);



// 获取资源设置
export const getConfigAction = declareRequest(
  'configLoading',
  'Get > /res/config'
);
// 供应商下拉
export const supplierTreeAction = declareRequest(
  'supplierTreeLoading',
  'Get > /res/auth/supplier/list-tree',
  'supplierTree: [] | res.data'
);
// 供应商下拉
export const orgListAction = declareRequest(
  'supplierTreeLoading',
  'Get > /res/auth/supplier/list-all-org',
  'orgList: [] | res.data'
);
// 资源设置详情
export const resDetailAction = declareRequest(
  'supplierTreeLoading',
  'Get > /res/config',
  'resDetailData: {} | res.data'
);
export const getAuthTreeAction = declareRequest(
  'categorizesTreeLoading',
  'Get > /res/categorizes/list-tree/auth',
  'categorizesTree: [] | res.data || []'
);
export const pageActionRes = declareRequest(
  'resLoading',
  'Get > /res/questions',
  'resTotal: 0 | res.totalCount & resDataSource: [] | res.data || []'
);
//选择试题资源
export const selectExams = declareRequest(
  'confirmLoading',
  'Post > @/exam-manage/questions/add-from-res'
);
