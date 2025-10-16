import React from 'react';
import { Connect } from '@cqsjjb/jjb-dva-runtime';
import { Form, Input, message, Modal, Select, TreeSelect, DatePicker } from 'antd';
import ControlWrapper from 'jjb-react-admin-component-new/ControlWrapper';
import { NS_GLOBAL } from '~/enumerate/namespace';
import dayjs from 'dayjs';
import { dealTreeParentDisabledStyle } from '~/enumerate/tools';


const AddExamPlanModal = props => {
  const [ form ] = Form.useForm();
  const [ treeData, setTreeData ] = React.useState([]);
  // const disabledTime= {
  //   disabledHours: ()=> Array.from({length: 23}, (value, index) => index ).slice(0, dayjs().get('hour')),
  //   disabledMinutes: ()=> Array.from({length: 59}, (value, index) => index).slice(0, dayjs().get('minute')),
  //   disabledSeconds: ()=> Array.from({length: 59}, (value, index) => index).slice(0, dayjs().get('second')),
  // };

  if (props.rowData) {
    form.setFieldsValue({
      ...props.rowData,
      date: [ dayjs(props.rowData.examStartTime), dayjs(props.rowData.examEndTime) ]
    });
  }

  React.useEffect(() => {
    props.getPostTreeAction().then(res => {
      if (res.success) {
        setTreeData(res.data);
      }
    });
  }, []);

  /**
   * 所属分类
   * @param selectedKeys
   * @param info
   */
  const onSelectType = (selectedKeys, info) => {
    console.log('onSelectType', selectedKeys, info);
    // form.setFieldsValue({ classifyName: info.name });
    // setFormNameData(data=>( {...data,classifyName: info.name}))
    // form.setFieldsValue({ planName: info.planName });
  };

  // 监听表单值的变化
  const handleValuesChange = (changedValues, allValues) => {
    console.log('changedValues', changedValues, 'allValues', allValues);
    if (changedValues.date) {

    }
    // if(changedValues.dateb){
    //   if(allValues.date == null){
    //     return message.error('请选选择理论考试日期')
    //   }
    //   const as =  allValues.date[ 0 ].format('YYYY-MM-DD HH:mm:ss');
    //   const ae = allValues.date[ 1 ].format('YYYY-MM-DD HH:mm:ss');
    //   // "2024-11-30 00:00:00" "2024-11-20 00:00:00"
    //   const bs = changedValues.dateb[ 0 ].format('YYYY-MM-DD HH:mm:ss');
    //   const be = changedValues.dateb[ 1 ].format('YYYY-MM-DD HH:mm:ss');
    //   const dateAValue = dayjs(ae);
    //   const dateBValue = dayjs(bs);
    //   if(dateBValue.isAfter(dateAValue)){
    //     message.error('开始时间小于理论考试日期结束时间');
    //     form.setFieldsValue({ dateB: null }); // 清空 B 日期
    //   }
    //   const now = dayjs(); // 获取当前时间
    //   if(dateAValue.isBefore(now) || dateAValue.isSame(now)){
    //     message.error('开始时间必须大于当前时间');
    //     form.setFieldsValue({ dateB: null }); // 清空 B 日期
    //   }
    // }

  };

  return (
    <Modal
      title={props.rowData
        ? '编辑考试计划'
        : '新增考试计划'}
      open
      onOk={() => {
        form.submit();
        console.log('data', form.getFieldsValue());
        const value = form.getFieldsValue();
        if (value.date) {
          value.examStartTime = value.date[ 0 ].format('YYYY-MM-DD HH:mm:ss');
          value.examEndTime = value.date[ 1 ].format('YYYY-MM-DD HH:mm:ss');
        }

        if (value.dateb) {
          value.examStartTime = value.dateb[ 0 ].format('YYYY-MM-DD HH:mm:ss');
          value.examEndTime = value.dateb[ 1 ].format('YYYY-MM-DD HH:mm:ss');
        }
        delete value.date;
        delete value.dateb;

        const addIsupdate = props.rowData
          ? props.updatePlanAction({ ...props.rowData, ...value })
          : props.AddPlanAction(value);

        addIsupdate.then(res => {
          if (res.success) {
            message.success(props.rowData
              ? '修改成功'
              : '添加成功');
            props.onCancel();
          }
        });

      }}
      onCancel={() => {
        props.onCancel();
      }}
    >
      <Form
        form={form}
        labelAlign="left"
        layout="vertical"
        onValuesChange={handleValuesChange}
      >
        <Form.Item
          name="examType"
          label="考试方式"
        >
          <Select
            placeholder="请选择考试方式"
          >
            <Select.Option value="THEORY">理论考试</Select.Option>
            {/*<Select.Option value="OPERATION">实操考试</Select.Option>*/}
          </Select>
        </Form.Item>

        <Form.Item
          label="考试计划名称"
          name="planName"
          rules={[ {
            required: true,
            message: '考试计划名称'
          } ]}
        >
          <Input
            maxLength={50}
            placeholder="考试计划名称"
          />
        </Form.Item>

        <Form.Item
          name="postCode"
          label="考试岗位"
          rules={[ {
            required: true,
            message: '请选择考试岗位'
          } ]}
        >
          <TreeSelect
            showSearch
            placeholder='请选择考试岗位'
            style={{ width: '100%' }}
            fieldNames={
              {
                label: 'postName',
                value: 'postCode'
              }
            }
            onSelect={onSelectType}
            treeData={dealTreeParentDisabledStyle(treeData)}
          />
        </Form.Item>
        <Form.Item
          name="date"
          label="理论考试时间"
          rules={[ {
            required: true,
            message: '请选择理论考试时间'
          } ]}
        >
          <DatePicker.RangePicker
            showTime
            style={{ width: '100%' }}
            format="YYYY-MM-DD HH:mm:ss"
            disabledDate={(current) => {
              return current && current.get('date') < dayjs().endOf('day').get('date');
            }}
            // disabledTime={(current, partial)=>{
            //   console.log(partial)
            //   return disabledTime
            // }}
          />
        </Form.Item>
        {/* <Form.Item*/}
        {/*   name="dateb"*/}
        {/*   label="理论考试时间"*/}
        {/*   rules={[ {*/}
        {/*     required: true,*/}
        {/*     message: '请选择理论考试时间'*/}
        {/*   } ]}*/}
        {/* >*/}
        {/*  <ControlWrapper.DatePicker.RangePicker showTime format="YYYY-MM-DD HH:mm:ss" />*/}
        {/*</Form.Item>*/}
        </Form>
    </Modal>
  );
};

export default Connect([ NS_GLOBAL ], true)(AddExamPlanModal);
