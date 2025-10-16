import React from 'react';
import { tools } from '@cqsjjb/jjb-common-lib';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, Modal } from 'antd';
import Table from '@cqsjjb/jjb-react-admin-component/Table';
import PageLayout from 'jjb-react-admin-component-new/PageLayout';
import SearchForm from '@cqsjjb/jjb-react-admin-component/SearchForm';
import { AntdTableFuncControl } from '@cqsjjb/jjb-common-decorator/antd';
import TableAction from '@cqsjjb/jjb-react-admin-component/TableAction';
import ControlWrapper from '@cqsjjb/jjb-react-admin-component/ControlWrapper';
import { InjectContext } from '~/enumerate/context';

import { NS_SUBJECT_MANAGE } from '~/enumerate/namespace';
import SetSubjectModal from '../components/SetSubjectModal';

const List = AntdTableFuncControl(props => {
  const context = React.useContext(InjectContext);
  const {
    loading,
    totalCount,
    subjectList
  } = props.subjectManage;
  const table = React.useRef();
  const [ form ] = Form.useForm();
  const [ state, setState ] = React.useState({
    currentData: null,
    // 当前数据
    showSetModal: false // 弹窗控制
  });
  const getList = params => {
    tools
      .routerParamMerge({
        ...tools.routerParamQuery(),
        ...params
      })
      .then(() => props.getSubjectListAction(tools.routerParamQuery()));
  };
  const onSetModal = values => {
    setState({
      currentData: values,
      showSetModal: true
    });
  };
  const deleteById = id => {
    Modal.confirm({
      title: '提示',
      content: '是否确认删除?',
      onOk: () =>
        props
          .subjectsDeleteAction({
            id
          })
          .then(resp => {
            if (resp.success) {
              context.message.success('删除成功');
              getList({
                pageIndex: 1
              });
            }
          })
    });
  };
  const doSearch = values => {
    getList({
      ...values,
      pageIndex: 1,
      pageSize: tools.routerParamQuery().pageSize
    });
  };
  const reset = () =>
    getList({
      subjectName: ''
    });
  React.useEffect(() => {
    getList({
      pageIndex: 1,
      pageSize: 10
    });
  }, []);
  return (
    <PageLayout
      title="科目管理"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          loading={loading}
          onClick={() => onSetModal(null)}
        >
					新增科目
				</Button>
      }
    >
			<SearchForm
        form={form}
        loading={loading}
        formLine={[
          <Form.Item
            name="subjectName"
            style={{
              marginBottom: 16
            }}
          >
						<ControlWrapper.Input
              allowClear
              label="科目名称"
              placeholder="输入科目名称查询"
            />
					</Form.Item>
        ]}
        onReset={reset}
        onFinish={values => doSearch(values)}
      />
			<Table
        ref={table}
        rowKey="id"
        scroll={{
          y: props.AXIS_Y
        }}
        loading={{
          spinning: loading,
          tip: '科目列表加载中...'
        }}
        columns={[
          {
            width: 60,
            title: '序号',
            render: (_, values, index) => {
              const page = parseInt(tools.routerParamQuery().pageIndex || 1);
              const size = parseInt(tools.routerParamQuery().pageSize || 10);
              return (page - 1) * size + index + 1;
            }
          },
          {
            title: '科目名称',
            dataIndex: 'subjectName'
          },
          {
            title: '科目编码',
            dataIndex: 'subjectCode'
          },
          {
            title: '操作',
            render: (_,record) => (
              <TableAction>
								<Button
                  type="link"
                  onClick={() => onSetModal(record)}
                >
									编辑
								</Button>
								<Button
                  type="link"
                  onClick={() => deleteById(record.id)}
                >
									删除
								</Button>
							</TableAction>
            )
          }
        ]}
        dataSource={subjectList}
        pagination={{
          total: totalCount,
          showQuickJumper: true,
          showSizeChanger: true,
          showTotal: total => `共${total}条数据`,
          current: parseInt(tools.routerParamQuery().pageIndex || 1),
          pageSize: parseInt(tools.routerParamQuery().pageSize || 10),
          onChange: (pageIndex, pageSize) =>
            getList({
              pageIndex,
              pageSize
            })
        }}
      />
      {state.showSetModal && (
        <SetSubjectModal
          close={reload => {
            if (reload) {
              getList();
            }
            setState({
              currentData: null,
              showSetModal: false
            });
          }}
          currentData={state.currentData}
        />
      )}
		</PageLayout>
  );
});
export default Connect([ NS_SUBJECT_MANAGE ], true)(List);
