import React from 'react';

import { Table } from 'antd';
import { tools } from '@cqsjjb/jjb-common-lib';

const PracticalDetail = props => {
  return (
    <div
      style={{
        marginTop: 16
      }}
    >
      <div
        style={{
          marginBottom: 8
        }}
      >
        考试项目：{props.optionItem || '--'}
      </div>
      <Table
        rowKey="index"
        columns={[
          {
            title: '考核内容',
            dataIndex: 'optionContent'
          },
          {
            title: '配分',
            width: 100,
            dataIndex: 'optionRaction'
          },
          {
            title: '评分标准',
            dataIndex: 'optionScoreContent'
          },
          {
            title: '分值',
            width: 100,
            dataIndex: 'optionScore'
          }
        ]}
        dataSource={tools.toArray(props.dataSource).map((i, index) => ({
          ...i,
          index: index + 1
        }))}
        pagination={false}
      />
    </div>
  );
};
export default PracticalDetail;
