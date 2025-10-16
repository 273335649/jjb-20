import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import './index.less';
import { Button, Table, Tag } from 'antd';

const CheckOutTheExamPapers = prpos => {
  const data = [
    {
      key: '1',
      name: '胡彦斌',
      age: 32,
      address: '西湖区湖底公园1号'
    },
    {
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号'
    }, {
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号'
    }
  ];
  const [ type, setType ] = React.useState(0); // 试卷类型 0 实操 1 理论
  return (
    <PageLayout
      previous
      history={prpos.history}
      title="查看试卷"
    >
    <div className="CheckOutTheExamPapers-box">
      <div className="CheckOutTheExamPapers">
        <div className="title-box">
          <div className="examPaper-name">
            <div className="title">这是示意试卷名称这是示意试卷名称</div>
            <div>（共xx题，xx分）</div>
          </div>
          <div className="examinee--info">
            <div>考生姓名：打賞</div>
            <div>答卷扣分：2分</div>
            <div>最终得分：<span className="examinee--info--scores">90分</span> <Tag color="#fa3b3b"> 作弊无效 </Tag> </div>
          </div>
        </div>
      </div>

      {
        type === 0
          ? (
            <Table
              pagination={false}
              columns={[
                {
                  title: '试题内容',
                  dataIndex: 'name',
                  render: (text, record, index) => {
                    const obj = {
                      children: text,
                      props: {}
                    };
                    if (index > 0 && data[ index - 1 ].name === text) {
                      obj.props.rowSpan = 0;
                    } else {
                      let count = 1;
                      for (let i = index + 1; i < data.length; i++) {
                        if (data[ i ].name === text) {
                          count++;
                        } else {
                          break;
                        }
                      }
                      obj.props.rowSpan = count;
                    }
                    return obj;
                  }
                },
                {
                  title: '考核内容',
                  dataIndex: 'age'
                }, {
                  title: '配分',
                  dataIndex: 'key'
                }, {
                  title: '评分标准',
                  dataIndex: 'address'
                }, {
                  title: '分值'
                }, {
                  title: <span style={{color:'#fa3b3b'}}>扣分</span>
                }, {
                  title: <span style={{color:'#00b42a'}}>得分</span>
                }
              ]}
              dataSource={data}
              footer={() => '考试说明：这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明这里是考试说明'}
            />
          )
          : type === 1
            ? (

              new Array(3).fill(null).map((item, index) => (
                <div className="examPaper-item">
            <div className="examPaper-item--title">
              <div className="title">这是示意试卷名称这是示意试卷名称</div>
              <div className="font-size-bl">得分：32分</div>
            </div>
              {
                [ 1, 2, 3, 4 ].map(item => (
                  <div className="examPaper-item--subject">
              <div className="examPaper-item--subject--title">
                <div className="examPaper-item--subject--title--msg">
                  <div>
                    <Button
                      ghost
                      size="small"
                      type="primary"
                      color="#0064C8"
                      style={{ borderRadius: '5px' }}
                    >
                      q231
                    </Button>
                  </div>
                  <div
                    dangerouslySetInnerHTML={{
                      __html:
                        `<img src="https://www.tp5.net/static/kindeditor/plugins/emoticons/images/12.gif" border="0" alt="" /><img src="https://www.tp5.net/static/kindeditor/plugins/emoticons/images/22.gif" border="0" alt="" />&nbsp; &nbsp; 313·1ASdassdadf <strong>112</strong>&nbsp; <span style="background-color:#E56600;">tavsdh</span><strong></strong>`
                    }}
                  />
                  <div style={{ textWrap: 'nowrap' }}>【单选，2分】</div>
                </div>
                <div>得分：0分</div>
              </div>
              <div className="examPaper-item--subject--option">
                {
                  new Array(3).fill(null).map(() => (
                    <div className="flex">
                      <div
                        className={false
                          ? 'examPaper-item--subject--option--radio'
                          : 'examPaper-item--subject--option--yuan'}
                        style={{
                          // data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAAWCAMAAADzapwJAAAAAXNSR0IArs4c6QAAADxQTFRFAAAA/0BA8Dw89jk5+jo6+Ts7+zs7+js7+js7+zo6+zs7+jo6+js7+zs7+js7+ktL+35+/d3d/v7+////dOcFiAAAAA50Uk5TAAgRG2B5rsvY4+/w8vLJQwHrAAAAi0lEQVQY03XRxwKDIBAE0AVpUgY1//+vySIlbecA+g60IWrRxoWSgzOaVpSN6IlWDd083uK3rjs+sjdXHl/xvI7lr6PeUg8e7esMifU6m9fzYk+azP37YO8TYMhh+lQ4Cpg+FYEKpk9FofyPs7SIsKVwQB1/rxO1dHnpqYSHlWrg0tLAtEobFZdV8RPXJxUWB4zhFAAAAABJRU5ErkJggg==
                          backgroundImage: 'url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAAWCAMAAADzapwJAAAAAXNSR0IArs4c6QAAAF1QTFRFAAAAAL8gALQtALMmALUqALMqALQrALQrALUqALQqALQqALQpALQqALQqAbQqBrUvDrg2H71DIb1FRMhjRchjSsloWs51dtaMe9iRluCnuurFyO7Q9vz3/P78////M4mIZwAAAA10Uk5TAAgRG2B5rsvY4+/w8kBLHacAAACdSURBVBjTddFJAoMgEETRAgFR+ZkHM+j9j5lFDMQYa/kWdFMtSZKsCzGlGJxVifEtU1pvPlrVfKWuJm2YpakkydT8pDaSPIt4yXZL7qzcDDa3K4BTmOv43ANBEYDd+aNHgKgEsH0Mly8lvZl+HC5FSdMj9ONwz0rMI/uxKKEs2D9PeSMnm8s7ZG3t2ufXqlopdu0MkvG5xq4c7c+JX5mHFOZqJ86aAAAAAElFTkSuQmCC)',
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: 'center'
                        }}
                      />
                         a .<span
                      style={{
                        marginLeft: '5px'
                      }}
                      className="vertical-text-top"
                      dangerouslySetInnerHTML={{ __html: `<img src="https://www.tp5.net/static/kindeditor/plugins/emoticons/images/12.gif" border="0" alt="" />313·1ASdassdadf <strong>112</strong>&nbsp; <span style="background-color:#E56600;">tavsdh</span><strong></strong>` }}
                    />
                        </div>
                  ))
                }
                <div className="verify-answer">
                      <div><span className="font-size-bl">正确答案：</span> <span style={{ color: '#00b42a' }}>A, C</span> </div>
                      <div><span className="font-size-bl">考生答案：</span> <span style={{ color: '#fa3838' }}>A, C</span></div>
                    </div>
                  </div>
                </div>
                ))
              }
                </div>
              ))
            )
            : ''
      }



    </div>
    </PageLayout>
  );
};

export default Connect([], true)(CheckOutTheExamPapers);
