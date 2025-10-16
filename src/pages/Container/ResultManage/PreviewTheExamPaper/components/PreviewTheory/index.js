
import React from "react";
import { Button } from 'antd';
// 理论预览
const PreviewTheory = props => {
  return (
    <>
      {
        new Array(3).fill(null).map((item, index) => (
          <div className="examPaper-item">
            <div className="examPaper-item--title">
              <div className="title">这是示意试卷名称这是示意试卷名称</div>
            </div>
            {
              [ 1, 2, 3 ].map(item => (
                <div className="examPaper-item--subject">
                  <div className="examPaper-item--subject--title">
                    <div className="examPaper-item--subject--title--msg">
                      <div>
                        <Button
                          ghost
                          size="small"
                          type="primary"
                          color="#0064C8"
                          style={{borderRadius: '5px'}}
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
                  </div>
                  <div className="examPaper-item--subject--option">
                    {
                      new Array(3).fill(null).map(() => (
                        <div className="flex">
                          <div/>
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
                  </div>
                </div>
              ))
            }
          </div>
        ))
      }
    </>
  );
}
export default PreviewTheory;
