const appSettings = require('../../../../common/appSettings.js')
const { getUrlParams, loginUrl, getPublicTicket } = require('./common.js')
const { loadModal, createDialog } = require('./modal.js')
const { ticket } = getUrlParams()
getPublicTicket()
/**
 * @type {axios.AxiosStatic}
 */
const Axios = require('../lib/axios.js')

const axios = Axios.create({
	// baseURL: 'http://192.168.253.52:8080'
	baseURL: appSettings.ptl.serviceSiteRootUrl.replace('/ptl', '')
})
axios.interceptors.request.use(
	config => {
		// config.data = {
		//   ...config.data,
		//   ticket
		// }
		if (config.method === 'get' && config.url.indexOf('file/upload/query') > -1 && !ticket) {	// 特殊处理公开端文件服务
			const publicTicket = localStorage.getItem('publicTicket');
			config.url += `&ticket=${publicTicket}`
		} else if (config.method === 'get') {
			config.url += `&ticket=${ticket}`
		} else {
			let formData = new FormData()
			if (config.data) {
				Object.keys(config.data).forEach(k => {
					let v = config.data[k]
					formData.append(k, typeof v === 'string' ? v : JSON.stringify(v))
				})
			}
			formData.append('ticket', ticket)
			config.data = formData
		}
		return config
	},
	err => {
		return Promise.reject(err)
	}
)
axios.interceptors.response.use(
	config => {
		if (config.data.status === '300' || config.data.status === '900') {
			if (config.request.responseURL.indexOf('validationDisclosureAll') > -1) {
				loadModal(createDialog(loginUrl))
				return Promise.reject()
			}
		}
		return config.data
	},
	err => {
		return Promise.reject(err)
	}
)

module.exports = axios
