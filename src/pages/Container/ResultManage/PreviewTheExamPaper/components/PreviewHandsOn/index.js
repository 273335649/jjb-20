import React from 'react';
import { Table, Tabs } from 'antd';

// 实操
const PreviewTheory = props => {
  const data = [
    {
      key: '1',
      name: '胡彦斌',
      age: 32,
      address: '西湖区湖底公园1号',
    },
    {
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
    },{
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
    },
  ]
  return (
    <>
      <Tabs
        defaultActiveKey="1"
        items={[
          {
            label: '试题说明',
            key: '1',
            children: (
              <div
                dangerouslySetInnerHTML={{
                  __html: `<img src="https://www.tp5.net/static/kindeditor/plugins/emoticons/images/12.gif" border="0" alt="" /><img src="https://www.tp5.net/static/kindeditor/plugins/emoticons/images/22.gif" border="0" alt="" />&nbsp; &nbsp; 313·1ASdassdadf <strong>112</strong>&nbsp; <span style="background-color:#E56600;">tavsdh</span><strong></strong>`
                }}
              ></div>
            )
          },
          {
            label: '试题内容',
            key: '2',
            children: (
              <Table
                pagination={false}
                columns={[
                  {
                    title: '试题内容',
                    dataIndex: 'name',
                    render: (text, record, index) => {
                      const obj = {
                        children: text,
                        props: {},
                      };
                      if (index > 0 && data[index - 1].name === text) {
                        obj.props.rowSpan = 0;
                      } else {
                        let count = 1;
                        for (let i = index + 1; i < data.length; i++) {
                          if (data[i].name === text) {
                            count++;
                          } else {
                            break;
                          }
                        }
                        obj.props.rowSpan = count;
                      }
                      return obj;
                    },
                  },
                  {
                    title: '考核内容',
                    dataIndex: 'age',
                  }, {
                    title: '配分',
                    dataIndex: 'key',
                  }, {
                    title: '评分标准',
                    dataIndex: 'address',
                  }, {
                    title: '分值'
                  }
                ]}
                dataSource={data}
              />
            )
          }
        ]}
      />
    </>
  );
};

export default PreviewTheory;
