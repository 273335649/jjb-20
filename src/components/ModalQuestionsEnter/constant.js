// 题型枚举
export const QUESTIONS_TYPE_ENUM = {
  // 单选题
  SINGLE_CHOICE: 'SINGLE_CHOICE',
  // 多选题
  MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
  // 判断题
  JUDGE: 'JUDGE'
};

// 题型选项
export const QUESTIONS_TYPE_OPTIONS = [
  {
    label: '单选题',
    value: QUESTIONS_TYPE_ENUM.SINGLE_CHOICE
  },
  {
    label: '多选题',
    value: QUESTIONS_TYPE_ENUM.MULTIPLE_CHOICE
  },
  {
    label: '判断题',
    value: QUESTIONS_TYPE_ENUM.JUDGE
  }
];

// 难度枚举
export const QUESTIONS_LEVEL_ENUM = {
  EASY: 'easy',
  MIDDLE: 'middle',
  HARD: 'hard'
};

// 难度选项
export const QUESTIONS_LEVEL_OPTIONS = [
  {
    label: '简单',
    value: QUESTIONS_LEVEL_ENUM.EASY
  },
  {
    label: '中等',
    value: QUESTIONS_LEVEL_ENUM.MIDDLE
  },
  {
    label: '困难',
    value: QUESTIONS_LEVEL_ENUM.HARD
  }
];
