import { declareRequest } from '@cqsjjb/jjb-dva-runtime';

//【v1.1.2】详情 /exam-manage/admin/plans/{id}
export const getPlansInfoAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/plans/{id}',
  'plansInfo: {} | res.data'
);

// 刷新签到密钥
export const refreshSignSecret  = declareRequest(
  'loading',
  'Post > @/exam-manage/admin/plans/refreshSignSecret > signId',

)

//刷新大屏密钥
export const refreshSignShowSecret = declareRequest(
  'loading',
  'Post > @/exam-manage/admin/plans/refreshSignShowSecret > signId',
)

