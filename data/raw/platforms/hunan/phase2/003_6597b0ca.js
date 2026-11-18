/**
 * @Author: px
 * @Date: 2023-11-06 10:28:52
 * @LastEditTime: 2023-11-21 11:07:01
 * @LastEditors: px
 * @Description: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 * @FilePath: \hunan-monitor-open-platform\public\config.env.js
 */
var __CTC_ENV__ = {
	// backend 服务地址
	apiUrl: '',
	// 开发环境代理地址
	devProxyUrl: 'https://hunan.jointsky.com:9029/',
	//主办单位
	zbdw: '湖南省生态环境厅',
	//邮编
	yb: '410014',
	//地址
	dz: '长沙市万家丽中路3段118号',
	//版权所有
	bqsy: '湖南省生态环境厅',
	//党政机关Url
	dzjgUrl:
		'https://bszs.conac.cn/sitename?method=show&id=26FC81A92FB856E1E053012819AC9D9A',
	//找错Url
	mistakeUrl:
		'https://zfwzgl.www.gov.cn/exposure/jiucuo.html?site_code=4300000056&url=http%3A%2F%2F222.244.103.251%3A8181%2Fhnyfpl'
}

if (typeof window === 'object') {
	window.__CTC_ENV__ = __CTC_ENV__
} else if (Object.prototype.toString.call(process) === '[object process]') {
	module.exports = __CTC_ENV__
}
