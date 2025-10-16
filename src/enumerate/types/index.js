import { color } from '@cqsjjb/jjb-common-lib';

/** 资源类型  */
export const RES_TYPE_ENUM = {
  '01': '岗前',
  '02': '继教',
  '03': '通用',
  gy: '公益'
};

/** 资源形式  */
export const COURSE_MODE_ENUM = {
  '01': '高清大屏',
  '02': '慕课',
  '03': '动画',
  '04': 'PPT',
  '05': '音频',
  '06': '录屏',
  '07': '情景剧',
  '08': '实操'
};

/** 资源渠道  */
export const COURSE_CHANNEL_ENUM = {
  '01': '自有',
  '02': '购买',
  '03': '其他'
};

/** 关联类型  */
export const RELATE_TYPE_ENUM = {
  LECTURE_NOTE: '讲义',
  CAPTION: '字幕',
  QUESTION: '试题',
  FILE: '文件',
  VIDEO: '视频'
};

/** 教师等级  */
export const TEACHER_GRADE_ENUM = {
  A: '初级（A）',
  B: '中级（B）',
  C: '高级/副教授（C）',
  D: '正高级/教授（D）',
  Z: '制作人（Z）',
  '0000': '无'
};

/** 性别  */
export const SEX_ENUM = {
  SEX_MAN: '男',
  SEX_WOMAN: '女'
};

/** 题型  */
export const QUESTION_TYPE_ENUM = {
  SINGLE_CHOICE: '单选',
  MULTIPLE_CHOICE: '多选',
  JUDGE: '判断'
};

/** 创建select options */
export const createOptions = enumType => {
  if (!enumType) {
    return [];
  }
  return Object.keys(enumType).map(key => ({
    label: enumType[key],
    value: key
  }));
};

/** 难度  */
export const DIFFICULTY_TYPE_ENUM = {
  easy: '简单',
  middle: '中等',
  hard: '困难'
};
export const formatTypeEnum = [
  'pdf',
  'ppt',
  'pptx',
  'doc',
  'docx',
  'txt',
  'xlsx',
  'xls'
];

/**
 * 星级
 * @type {{1: string, 2: string, 3: string, 4: string, 5: string}}
 */
export const STAR_LIST_ENUM = {
  1: '1星',
  2: '2星',
  3: '3星',
  4: '4星',
  5: '5星'
};

/**
 * 备案状态
 * @type {{RECORDED: string, NOT_RECORD: string}}
 */
export const ICP_FILING_STATUS = {
  NOT_RECORD: '未备案',
  RECORDED: '已备案'
};

//审核状态
export const ICP_FILING_STATUS_ENUM = {
  NOT_ARRAIGNED: {
    txt: '未提审',
    color: color.ORANGE
  },
  TO_AUDIT: {
    txt: '待审核',
    color: color.ORANGE
  },
  AUDITING: {
    txt: '审核中',
    color: color.ORANGE
  },
  AUDITED: {
    txt: '审核成功',
    color: color.GREEN
  },
  FAILED: {
    txt: '审核失败',
    color: color.RED
  },
  RETRACTED: {
    txt: '主动撤回',
    color: color.RED
  }
};

// 条件类型
export const CONDITION_TYPE_ENUM = {
  INDUSTRY: 'INDUSTRY',
  // 行业(类目)
  JOB_TYPE: 'JOB_TYPE',
  // 工种
  YEAR: 'YEAR',
  // 年份
  REGION: 'REGION',
  // 区域
  CHANNEL: 'CHANNEL',
  // 渠道
  PRODUCER: 'PRODUCER' // 制作方/讲师
};

// 条件类型选项
export const CONDITION_TYPE_OPTIONS = [
  {
    label: '类目',
    value: CONDITION_TYPE_ENUM.INDUSTRY
  },
  {
    label: '工种',
    value: CONDITION_TYPE_ENUM.JOB_TYPE
  },
  {
    label: '年份',
    value: CONDITION_TYPE_ENUM.YEAR
  },
  {
    label: '区域',
    value: CONDITION_TYPE_ENUM.REGION
  },
  {
    label: '渠道',
    value: CONDITION_TYPE_ENUM.CHANNEL
  },
  {
    label: '制作方/讲师',
    value: CONDITION_TYPE_ENUM.PRODUCER
  }
];