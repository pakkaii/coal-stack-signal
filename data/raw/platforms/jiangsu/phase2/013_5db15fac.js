const axios = require('../utils/axios.js')
const appSettings = require('../../../../common/appSettings.js')

let ticketCantonCache;

const cache = {}
let cantonCache, industryCache, wasteCache, deptCache
/**
 * @description: 江苏行政区
 * @param {*}
 * @return {*}
 */
const queryTCodCantonJS = () => {
	if (cantonCache) {
		return Promise.resolve(cantonCache)
	}
	return new Promise((resolve, reject) => {
		axios.postForm('spsarchive-webapp/service/spsarchive/main/tCodCantonModel/queryTCodCantonJS').then(res => {
			cantonCache = res
			resolve(cantonCache)
		})
	})
}

/**
 * @description: 根据权限获取行政区
 * @param {*}
 * @return {*}
 */
const queryCantonByTicket = () => {
	if (ticketCantonCache) {
		return Promise.resolve(ticketCantonCache)
	}
	return new Promise((resolve, reject) => {
		axios.postForm('spsarchive-webapp/service/spsarchive/main/tCodCantonModel/queryTCodCantonJSByTicket').then(res => {
			ticketCantonCache = res
			resolve(ticketCantonCache)
		})
	})
}

// 获取用户所属新政去
const queryUserCanton = () => {
	return Promise.resolve(axios.postForm('coms/service/userCanton/getFirstUserCantonList'))
}
// 根据编码获取行政区
const queryCantonByCode = cantonCode => {
	axios.postForm('spsarchive-webapp/service/spsarchive/main/tCodCantonModel/queryTCodCantonJS', { queryParams: { code: cantonCode, level: '4', type: '' } })
}

const getIndustryTree = () => {
	if (industryCache) {
		return Promise.resolve(industryCache)
	}
	return new Promise((resolve, reject) => {
		axios.postForm('spsarchive-webapp/service/entarchive/common/getIndustryTree').then(res => {
			industryCache = res.data
			resolve(industryCache)
		})
	})
}

const getWasteTree = () => {
	if (wasteCache) {
		return Promise.resolve(wasteCache)
	}
	return new Promise((resolve, reject) => {
		axios.postForm(`spsarchive-webapp/service/bas/disclosure/disclosureUnitController/getDictNationalHazaedousWaste`).then(res => {
			wasteCache = res.data
			resolve(wasteCache)
		})
	})
}

const getDeptModel = () => {
	if (deptCache) {
		return Promise.resolve(deptCache)
	}
	return new Promise((resolve, reject) => {
		axios.postForm(`spsarchive-webapp/service/bas/disclosure/disclosureUnitController/getDeptModel`).then(res => {
			deptCache = res.data
			resolve(deptCache)
		})
	})
}

// 获取字典树
const getCodeDictTree = code => {
	if (cache[code]) {
		return Promise.resolve(cache[code])
	}
	return new Promise((resolve, reject) => {
		axios
			.post(`spsarchive-webapp/service/entarchive/common/getCodeDictTreeByOrder`, {
				code
			})
			.then(res => {
				// cache[code] = res.data.map(item => ({ label: item.name, value: item.code }))
				resolve(res.data)
			})
	})
}
/**
 * @title 获取字典表
 */
const getCodeDict = code => {
	if (cache[code]) {
		return Promise.resolve(cache[code])
	}
	return new Promise((resolve, reject) => {
		axios
			.post(`spsarchive-webapp/service/entarchive/common/getCodeDict`, {
				code
			})
			.then(res => {
				cache[code] = res.data.map(item => ({ label: item.name, value: item.code }))
				resolve(cache[code])
			})
	})
}
/**
 * @description:
 * @param {1 | 2 | 3 | 4} code
 * @return {*}
 */
const queryTCodPollutantWryName = code => {
	if (cache[`pollute${code}`]) {
		return Promise.resolve(cache[`pollute${code}`])
	}
	return new Promise((resolve, reject) => {
		axios
			.post(`spsarchive-webapp/service/movesource/main/tCodDictModel/queryTCodPollutantWryName`, {
				pollutionType: code
			})
			.then(res => {
				cache[`pollute${code}`] = res.data.map(item => ({ label: item.pollutionName, value: item.pollutionCode }))
				resolve(cache[`pollute${code}`])
			})
	})
}
/**
 * @description: 通过fileId获取文件
 * @param {string} fileID
 * @return {Promise<any>}
 */
const queryFileById = fileID => {
	return axios.get(`shencai-webupload/${appSettings.fileServer.query}?fileID=${fileID}&prodID=${appSettings.fileServer.prodID}`)
}

/**
 * @description: 根据企业名称或统一社会信用代码去大表精确查企业信息
 * @return {*}
 */
const queryPublicEnterpriseBySpNameAndCreditCode = keyword => {
	return axios.post('spsarchive-webapp/service/selfExaminePublic/queryPublicEnterpriseBySpNameAndCreditCode', {
		queryParams: {
			keyword
		}
	})
}
/**
 * @description: 根据企业名称或统一社会信用代码去大表模糊查十个企业信息
 * @return {*}
 */
 const queryPublicEnterpriseListBySpNameAndCreditCode = keyword => {
	return axios.post('spsarchive-webapp/service/selfExaminePublic/queryPublicEnterpriseListBySpNameAndCreditCode', {
		queryParams: {
			keyword
		}
	})
}
/**
 * @description: 根据spCode获取基本信息
 * @return {*}
 */
const queryPollutionBasicInfo = spCode => {
	return axios.post('spsarchive-webapp/service/publicPlatformInfo/baseInfo/queryPollutionBasicInfo', {
		spCode
	})
}

// 查询依法披露列表
const querypagedisclosurenoticemodel = (queryParams, pagingParams) => {
	return axios.postForm(`spsarchive-webapp-zf/service/spsarchive/main/businessManage/querypagedisclosurenoticemodel`, {
		queryParams, pagingParams
	})
}

// 通知公告反馈
const disclosurenoticefeedback = (queryParams) => {
	return axios.postForm(`${service}service/spsarchive/main/businessManage/disclosurenoticefeedback`, {
		queryParams
	})
}

module.exports = {
	queryTCodCantonJS,
	queryUserCanton,
	queryCantonByCode,
	queryCantonByTicket,
	getIndustryTree,
	getWasteTree,
	getDeptModel,
	queryFileById,
	getCodeDict,
    getCodeDictTree,
	queryTCodPollutantWryName,
	queryPublicEnterpriseBySpNameAndCreditCode,
	queryPublicEnterpriseListBySpNameAndCreditCode,
	querypagedisclosurenoticemodel,
	disclosurenoticefeedback,
	queryPollutionBasicInfo
}
