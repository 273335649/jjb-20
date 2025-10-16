
import { declareRequest } from "@cqsjjb/jjb-dva-runtime";

export const getGlobalPostTreeAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/posts',
  'postGlobalTree: [] | res.data'
)
export const getGlobalPaperTreeAction = declareRequest(
    'loading',
    'Get > /exam-manage/admin/papers/listPaper',
    'allListPaper: [] | res.data'
  )

export const getQuestionExamListAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/papers/preview > id'
)

export const subjectscoreSendAction = declareRequest(
    'loading',
    'Post > @/exam-manage/api/subjectscore'
  )
export const subjectscoreDetailAction = declareRequest(
    'loading',
    'Get > /exam-manage/api/subjectscore',
    'subjectscoreDetail: {} | res.data'
  )

// 查询岗位管理下拉树  /exam-manage/admin/posts
export const getPostTreeAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/posts',
  'postTree: [] | res.data'
)

// 【v1.1.2】新增  /exam-manage/admin/plans
export const AddPlanAction = declareRequest(
  'loading',
  'Post > @/exam-manage/admin/plans',
  'addPlans: {} | res.data'
)
//【v1.1.2】修改 /exam-manage/admin/plans
export const updatePlanAction = declareRequest(
  'loading',
  'Put > @/exam-manage/admin/plans',
  'updatePlans: {} | res.data'
)
// 【v1.1.2】excel模板地址 /exam-manage/admin/students/excelModleUrl
export const getExcelModleUrlAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/students/excelModleUrl',
  'excelModleUrl: {} | res.data'
)
