/*
 * @Description: 
 * @Version: 2.0
  
 * @Date: 2023-06-21 10:19:12
 * @LastEditors: Zheng Zhitao
 * @LastEditTime: 2024-01-11 16:58:13
 */
(function(root, factory) {
  if (typeof define === "function" && define.amd) {
    // AMD
    define(["exports"], factory);
  } else if (typeof exports === "object" && typeof exports.nodeName !== "string") {
    // Node, CommonJS-like
    factory(module.exports);
  } else {
    factory(root);
  }
})(this, function(exports) {
  //--------------------------!!!重要配置，请勿随意修改!!!-------------------------------
  exports.app = "YDAPP"; //成果提交app上传静态文件目录配置
  exports.applet = "WXXCX"; //成果提交小程序上传静态文件目录配置
  exports.web = "WZ"; //成果提交网站上传静态文件目录配置
  exports.report = "YJBG"; //成果提交研究报告上传静态文件目录配置
  exports.innovate = "CXFA"; //成果提交创新方案上传静态文件目录配置
  exports.spread = "CBCP"; //成果提交传播产品上传静态文件目录配置
  exports.equity = "QYSS"; //权益申诉上传静态文件目录配置

  exports.baseURL = "/backOpen/open/data"; //微服务服务名
  //exports.baseURL = '/open/dataxulin' //徐林
  //exports.baseURL = '/open/dataluyun' //陆云
  //exports.baseURL = '/open/datacsy' //陈尚元
  //exports.baseURL = '/open/datanan' //郑铁男
  exports.staticBaseUrl = "/odmstatic"; //静态文件（图片）服务名

  //!!测试环境配置对象【打包命令npm run build】使用此配置
  exports.test = {
    //登录跳转统一平台【测试地址】
    certificationUrl:
      "https://tyrztest.gd.gov.cn/pscp/sso/connect/page/oauth2/authorize?service=initService&response_type=code&client_id=kfgdzfsjtykfpt&scope=all&redirect_uri=http%3a%2f%2fwww.audaqueproxy.com%3a10098%2findex",
    //退出跳转统一平台【测试地址】
    certificationOutUrl:
      "https://tyrztest.gd.gov.cn/_tif_sso_logout_/?redirect_uri=http%3a%2f%2fwww.audaqueproxy.com%3a10129%2findex",
    //修改帐号信息跳转统一平台【测试地址】
    certificationEditUrl: "https://tyrztest.gd.gov.cn/tif/sso/static/manage/info",
    //无障碍浏览本地调试地址【测试地址】
    wza_url: "/js/wza.js?app=www.audaqueproxy.com",
    //长者助手【测试地址】
    wza_url2: "/js/aria.js?app=audaqueproxytest",
  };

  //!!正式环境配置对象【打包命令npm run prod】使用此配置
  exports.prod = {
    //登录跳转统一平台【生产地址】
    certificationUrl:
      "https://tyrz.gd.gov.cn/tif/sso/connect/page/oauth2/authorize?service=initService&response_type=code&client_id=gdrz_kfgdzfsjty&scope=all&redirect_uri=http%3a%2f%2fgddata.gd.gov.cn",
    //退出跳转统一平台【生产地址】
    certificationOutUrl: "https://tyrz.gd.gov.cn/_tif_sso_logout_/?redirect_uri=http%3a%2f%2fgddata.gd.gov.cn",
    //修改帐号信息跳转统一平台【生产地址】
    certificationEditUrl: "https://tyrz.gd.gov.cn/tif/sso/static/manage/info",
    //无障碍浏览本地调试地址【生产地址】
    wza_url: "/js/wza.js?app=gddata.gd.gov.cn",
    //长者助手【生产地址】
    wza_url2: "/js/aria.js?app=http-gddata-gd-gov-cn",
  };

  exports.title = "“开放广东”全省政府数据统一开放平台"; // 标题名称
  exports.channel = "sjkfds2021"; //数据大赛标识位
  exports.qrcode_url = ""; //分享二维码连接   不写时默认当前分享页面的连接
  exports.qrcode_wburl = ""; //分享到微博的连接  不写时默认当前分享页面的连接
});
