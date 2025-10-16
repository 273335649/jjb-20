module.exports = {
  // 应用后端git地址，部署上线需要
  javaGit: 'http://192.168.1.242:10985/jjb/train/jjb-apps-exam-manage/jjb-apps-exam-manage-backend/java-jjb-apps-exam-manage.git',
  // 应用后端仓库名称，部署上线需要
  javaGitName: 'java-jjb-apps-exam-manage',
  // 环境配置
  environment: {
    development: {
      // 应用后端分支名称，部署上线需要
      'javaGitBranch': 'v_1.2.14.1',
      // 接口服务地址
      API_HOST: 'http://121.40.150.22:10062',
       //API_HOST: 'https://yjpxks.cqzxaq.com',
       //API_HOST: ''
    },
    production: {
      // 应用后端分支名称，部署上线需要
      javaGitBranch: 'cqyj-v_1.2.19',
      // 接口服务地址
      API_HOST: ''
    }
  },
  // 应用唯一标识符
  appIdentifier: 'exam-manage',
  // 应用上下文注入全局变量
  contextInject: {
    // 应用Key
    appKey: 'd1f4e17e322a4917aa0d651cf92cbb2d'
  },
  // public/index.html注入全局变量
  windowInject: {
    // 应用标题
    title: '在线测评应用',
    // 注入css链接集合
    links: [],
    element: {
      root: {
        // 挂载DOM元素ID
        id: 'root'
      }
    },
    // 注入js链接集合
    scripts: [
      "https://jjboss.oss-cn-hangzhou.aliyuncs.com/web/js/editor.js",
      'https://cdn.cqjjb.cn/jcloud/use/plugin/7514dc60ff6311ed918763639cf7713f/latest'
    ]
  },
  // 开发服务
  server: {
    // 监听端口号
    'port': '8001',
    // 服务地址
    'host': '0.0.0.0',
    // 是否自动打开浏览器
    open: true
  },
  // 框架
  framework: {
    // ant-design
    antd: {
      // 全局antd-class-name前缀
      'ant-prefix': 'micro-temp',
      // 全局字体
      'fontFamily': 'PingFangSC-Regular',
      // 全局主题色
      'colorPrimary': '#0064C8',
      // 全局圆角
      'borderRadius': 2
    }
  },
  // webpack
  webpackConfig: {
    // 单页面插件
    htmlWebpackPluginOption: {
      // 自动注入编译后的文件到public/index.html中
      inject: true
    }
  }
};
