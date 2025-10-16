import React from 'react';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import './index.less';
import { Button, Tag } from 'antd';
import { PreviewHandsOn, PreviewTheory } from './components';

const PreviewTheExamPaper = prpos => {

  return (
    <PageLayout
      previous
      history={prpos.history}
      title="预览试卷"
    >
    <div className="PreviewTheExamPaper-box">
      <div className="PreviewTheExamPaper">
        <div className="title-box">
          <div className="examPaper-name">
            <div className="title">这是示意试卷名称这是示意试卷名称</div>
            <div>（共xx题，xx分）</div>
          </div>
        </div>
      </div>
      {/*实操*/}
      {/*<PreviewHandsOn/>*/}
      {/*理论*/}
      <PreviewTheory/>
    </div>
    </PageLayout>
  );
};

export default Connect([], true)(PreviewTheExamPaper);
