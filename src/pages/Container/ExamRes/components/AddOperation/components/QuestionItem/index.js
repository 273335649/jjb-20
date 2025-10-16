import dayjs from 'dayjs';

import React, { useEffect } from 'react';

import { tools } from '@cqsjjb/jjb-common-lib';
import {
  Card,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Space
} from 'antd';
import {
  CloseCircleOutlined,
  MinusCircleOutlined,
  PlusCircleOutlined
} from '@ant-design/icons';

import './index.less';

// 实操题一项
const QuestionItem = props => {
  const { item, optionList, setOptionList, form } = props;

  /**
   * @description 添加一项
   * @param pKey 最上级的Key
   */
  const addOption = pKey => {
    setOptionList(list =>
      list.map(v => {
        if (v.key === pKey) {
          return {
            ...v,
            options: [
              ...v.options,
              {
                key: `${dayjs().valueOf()}`,
                optionContent: undefined,
                optionRaction: undefined,
                optionScoreContent: undefined,
                optionScore: 0
              }
            ]
          };
        } else {
          return v;
        }
      })
    );
  };

  /**
   * @description 删除某一个选项
   * @param pKey 父级key
   * @param cKey 选项key
   */
  const deleteByKey = (pKey, cKey) => {
    setOptionList(list =>
      list.map(v => {
        if (v.key === pKey) {
          return {
            ...v,
            options: v.options.filter(o => o.key !== cKey)
          };
        } else {
          return v;
        }
      })
    );
  };
  const totalScore = Form.useWatch([item.key, 'totalScore'], form);
  useEffect(() => {
    const current = form.getFieldValue(item.key);
    if (current && Array.isArray(item.options)) {
      form.setFieldValue(
        [item.key, 'totalScore'],
        item.options.reduce((pre, cur) => {
          return pre + Number(current[cur.key]?.optionRaction || 0);
        }, 0)
      );
    }
  }, [item.options?.length]);
  useEffect(() => {
    const formValue = form.getFieldsValue();
    form.setFieldValue(
      'queTotalScore',
      optionList.reduce((pre, cur) => {
        return pre + Number(formValue[cur.key].totalScore || 0);
      }, 0)
    );
  }, [totalScore]);
  return (
    <div
      key={item.key}
      className="question-item-container"
    >
      <Card size="small">
        {optionList.length > 1 && (
          <div className="icon-close">
            <CloseCircleOutlined
              style={{
                color: '#ff3b3b',
                cursor: 'pointer',
                fontSize: 20
              }}
              onClick={() => props.deleteOptionByKey(item.key)}
            />
          </div>
        )}
        <Row>
          <Col flex={1}>
            <Flex
              gap={16}
              align="center"
            >
              <Form.Item
                name={[item.key, 'optionItem']}
                label="考试项目"
                style={{
                  flex: 1
                }}
                initialValue={item.optionItem || undefined}
              >
                <Input
                  allowClear
                  maxLength={300}
                  placeholder="请输入考试项目"
                />
              </Form.Item>
              <Form.Item
                name={[item.key, 'buckleEnum']}
                label="是否为扣分项"
                initialValue={item.buckleEnum || 'FALSE'}
                valuePropName="checked"
                getValueProps={value => ({
                  checked: tools.isTrueEnum(value)
                })}
                getValueFromEvent={e => tools.toBoolEnum(e.target.checked)}
              >
                <Checkbox
                  onChange={e => {
                    if (e.target.checked) {
                      form.setFieldValue([item.key, 'totalScore'], 0);
                      item.options.forEach(child => {
                        form.setFieldValue([item.key, child.key], {
                          ...form.getFieldValue([item.key, child.key]),
                          optionRaction: '扣分项'
                        });
                      });
                    } else {
                      item.options.forEach(child => {
                        form.setFieldValue([item.key, child.key], {
                          ...form.getFieldValue([item.key, child.key]),
                          optionRaction: undefined
                        });
                      });
                    }
                  }}
                />
              </Form.Item>
              <Form.Item
                noStyle
                shouldUpdate={(pre, cur) => pre[item.key] !== cur[item.key]}
              >
                {({ getFieldValue }) => {
                  const current = getFieldValue(item.key) || {};
                  if (current.buckleEnum === 'FALSE') {
                    return (
                      <Form.Item
                        name={[item.key, 'totalScore']}
                        label="总分值"
                        initialValue={item.totalScore || 0}
                      >
                        <InputNumber
                          disabled
                          allowClear
                          min={0}
                          precision={0}
                          placeholder="分值"
                        />
                      </Form.Item>
                    );
                  }
                }}
              </Form.Item>
            </Flex>
          </Col>
        </Row>
        <Row
          style={{
            marginBottom: 12
          }}
          gutter={15}
        >
          <Col span={8}>考试内容</Col>
          <Col span={4}>配分</Col>
          <Col span={8}>评分标准</Col>
        </Row>
        {item.options?.map((option, oIndex) => (
          <Row
            key={`${item.key}-${option.key}`}
            align="middle"
            gutter={15}
          >
            <Col span={8}>
              <Form.Item
                name={[item.key, option.key, 'optionContent']}
                initialValue={option.optionContent || undefined}
              >
                <Input.TextArea
                  allowClear
                  maxLength={300}
                  placeholder="请输入考试内容"
                />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item
                noStyle
                shouldUpdate={(pre, cur) => pre[item.key] !== cur[item.key]}
              >
                {({ getFieldValue, setFieldValue }) => {
                  const current = getFieldValue(item.key) || {};
                  if (current.buckleEnum === 'FALSE') {
                    return (
                      <Form.Item
                        name={[item.key, option.key, 'optionRaction']}
                        initialValue={option.optionRaction || undefined}
                      >
                        <InputNumber
                          allowClear
                          min={0}
                          placeholder="请输入配分"
                          onChange={value => {
                            let totalScore = 0;
                            if (item.options?.length) {
                              totalScore = item.options.reduce(
                                (total, child) => {
                                  if (option.key === child.key) {
                                    return total + Number(value || 0);
                                  }
                                  return (
                                    total +
                                    Number(
                                      current[child.key]?.optionRaction || 0
                                    )
                                  );
                                },
                                0
                              );
                              setFieldValue(
                                [item.key, 'totalScore'],
                                totalScore
                              );
                            }
                          }}
                        />
                      </Form.Item>
                    );
                  } else {
                    return (
                      <Form.Item
                        name={[item.key, option.key, 'optionRaction']}
                        initialValue={option.optionRaction || '扣分项'}
                      >
                        <Input.TextArea
                          allowClear
                          maxLength={50}
                          placeholder="请输入"
                        />
                      </Form.Item>
                    );
                  }
                }}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name={[item.key, option.key, 'optionScoreContent']}
                initialValue={option.optionScoreContent || undefined}
              >
                <Input.TextArea
                  allowClear
                  maxLength={1000}
                  placeholder="请输入评分标准"
                />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Row gutter={16}>
                <Col
                  style={{
                    marginTop: 5
                  }}
                >
                  <Space>
                    {item.options.length > 1 && (
                      <MinusCircleOutlined
                        style={{
                          color: 'red',
                          cursor: 'pointer',
                          fontSize: 22
                        }}
                        onClick={() => deleteByKey(item.key, option.key)}
                      />
                    )}
                    {item.options.length === oIndex + 1 && (
                      <PlusCircleOutlined
                        style={{
                          cursor: 'pointer',
                          fontSize: 22
                        }}
                        onClick={() => addOption(item.key)}
                      />
                    )}
                  </Space>
                </Col>
              </Row>
            </Col>
          </Row>
        ))}
      </Card>
    </div>
  );
};
export default QuestionItem;
