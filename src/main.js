import dayjs from 'dayjs';

import 'dayjs/locale/zh-cn';
import 'antd/dist/reset.css';

import { setup } from '@cqsjjb/jjb-dva-runtime';
import { message } from 'antd';
import { setJJBCommonAntdMessage } from '@cqsjjb/jjb-common-lib';

dayjs.locale('zh-cn');
setJJBCommonAntdMessage(message);
const app = setup();
if (!window.__POWERED_BY_QIANKUN__) {
	window.__coreLib = {};
	window.__coreOnlineExamLib = {};
	window.__coreLib.React = require('react');
	window.__coreLib.ReactDOM = require('react-dom');
	window.__coreLib.jjbCommonLib = require('@cqsjjb/jjb-common-lib');

	window.__coreOnlineExamLib['react'] = require('react');
	window.__coreOnlineExamLib['react-dom'] = require('react-dom');
	window.__coreOnlineExamLib['@cqsjjb/jjb-common-lib'] = require('@cqsjjb/jjb-common-lib');
}

/**
 * @description 挂载
 * @param props {{ setGlobalState: ({ rendered: boolean }) => void }}
 * @returns {Promise<*>}
 */
export const mount = async props => {
	window.__coreLib = {};
	window.__coreOnlineExamLib = {};

	window.__coreLib.React = require('react');
	window.__coreLib.ReactDOM = require('react-dom');
	window.__coreLib.jjbCommonLib = require('@cqsjjb/jjb-common-lib');

	window.__coreOnlineExamLib['react'] = require('react');
	window.__coreOnlineExamLib['react-dom'] = require('react-dom');
	window.__coreOnlineExamLib['@cqsjjb/jjb-common-lib'] = require('@cqsjjb/jjb-common-lib');
	app.mount();
};

/**
 * @description 卸载
 * @param props {object}
 * @returns {Promise<*>}
 */
export const unmount = async props => {
	app.unmount(props);
	delete window.__coreLib.React;
	delete window.__coreLib.ReactDOM;
	delete window.__coreLib.jjbCommonLib;

	delete window.__coreOnlineExamLib['react'];
	delete window.__coreOnlineExamLib['react-dom'];
	delete window.__coreOnlineExamLib['@cqsjjb/jjb-common-lib'];
};

/**
 * @description 启动
 * @param props
 */
export const bootstrap = async props => app.bootstrap(props);
