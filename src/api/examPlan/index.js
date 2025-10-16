
import { declareRequest } from "@cqsjjb/jjb-dva-runtime";

export const getPostTreeAction = declareRequest(
  'loading',
  'Get > /exam-manage/admin/plans',
  'examPlanList: [] | res.data & totalCount: 0 | res.totalCount'
)

export const getStudentListAction = declareRequest(
    'loading',
    'Get > /exam-manage/admin/students',
    'studentList: [] | res.data & totalStudentCount: 0 | res.totalCount'
  )

// 【v1.1.2】删除（单个）  /exam-manage/admin/plans/{id}
export const deletePlanAction = declareRequest(
  'loading',
  'Delete > @/exam-manage/admin/plans/{id}',
  'deletePlans: {} | res.data'
)

// 【v1.1.2】新增考生信息  /exam-manage/admin/students
export const addStudentAction = declareRequest(
  'loading',
  'Post > @/exam-manage/admin/students',
  'addStudent: {} | res.data'
)
// 【v1.1.2】修改考生信息 /exam-manage/admin/students
export const editStudentAction = declareRequest(
  'loading',
  'Put > @/exam-manage/admin/students',
  'editStudent: {} | res.data'
)
// 【v1.1.2】删除考生信息（单个） /exam-manage/admin/students/{id}
export const deleteStudentAction = declareRequest(
  'loading',
  'Delete > @/exam-manage/admin/students/{id}',
  'deleteStudent: {} | res.data'
)

export const motifyStatus = declareRequest(
  'loading',
  'Post > @/exam-manage/admin/plans/status',
)

