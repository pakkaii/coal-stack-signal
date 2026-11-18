const axios = require("../utils/axios.js")
const appSettings = require('../../../../common/appSettings.js')
const serviceConfig = `${(location.origin.indexOf('49.77.204.12:18181')>-1 || location.origin.indexOf('172.26.198.96:8181')>-1) && '-zf/' || '/'}`
const service = "spsarchive-webapp" + serviceConfig

/**
 * @title 获取填报类型
 * @param {object} params
 * @return {}
 */
const queryBusinessTagList = (type, isRole, queryParams = {}) => {
  return axios.postForm(`${service}service/disclosurebylaw/disclosureByLawFillStatisticsController/queryBusinessTagList`, {
    type,
    isRole,
    queryParams
  })
}

/**
 * @title 查询表单数据
 * @param {object} params
 * @return {}
 */
const pageDisclosureByLawAccountModel = (params) => {
  return axios.postForm(`${service}service/disclosurebylaw/disclosureByLawFillStatisticsController/pageDisclosureByLawAccountModel`, {
    ...params,
  })
}

/**
 * @title 查询表单数据---新
 * @param {object} params
 * @return {}
 */
 const pageDisclosureByLawAccountModelNew = (params) => {
  return axios.postForm(`${service}service/disclosurebylaw/disclosureByLawFillStatisticsController/pageDisclosureByLawAccountModelNew`, {
    ...params,
  })
}

/**
 * @title 导出excel
 * @param {} 
 * @return {}
 */
const exportDisclosureByLawAccountExcel = () => {
  let baseURL = appSettings.ptl.serviceSiteRootUrl.replace('/ptl','')
  return baseURL + service + 'service/disclosurebylaw/disclosureByLawFillStatisticsController/exportDisclosureByLawAccountExcel'
}
/**
 * @title 导出excel---新
 * @param {} 
 * @return {}
 */
 const exportDisclosureByLawAccountExcelNew = () => {
  let baseURL = appSettings.ptl.serviceSiteRootUrl.replace('/ptl','')
  return baseURL + service + 'service/disclosurebylaw/disclosureByLawFillStatisticsController/exportDisclosureByLawAccountExcelNew'
}


/**
 * 根据数量查询访问时间
 * */
const getIpAccessNumByServiceName = (params) => {
  return axios.postForm(`${service}service/disclosurebylaw/disclosureByLawFillStatisticsController/getIpAccessNumByServiceName`, {
    ...params,
  })
}

/**
 * @title 获取自行监测公示信息
 * @param {object} queryParams
 * @return {}
 */
 const queryPublicEnterpriseList = (queryParams, pagingParams) => {
  return axios.post(`${service}service/selfExaminePublic/queryPublicEnterpriseList`, {
    queryParams,
    pagingParams
  })
}

// /**
//  * @title 获取动态表单数据台账
//  * @return {}
//  */
// const queryDynamicData = (queryParams, pagingParams) => {
//   const { cantonCode, taskId, formId } = queryParams
//   return axios.post(`dynamicform/table/pageParameterEntList`, {
//     cantonCode,
//     taskId,
//     formId,
//     page: pagingParams.pageIndex,
//     pageSize: pagingParams.pageSize,
//   })
// }

/**
 * @title 获取动态表单数据台账
 * @return {}
 */
const queryDynamicData = (queryParams, pagingParams) => {
  return axios.post(`${service}service/spsarchive/wasteSaltInfoController/queryMandatorytaskProgress`, {
    queryParams,
    pagingParams
  })
}

/**
 * @title 获取动态表单数据台账
 * @return {}
 */
const pageParameterEntList = (queryParams, pagingParams) => {
  const { cantonCode, taskId, formId } = queryParams
  const {pageIndex, pageSize} = pagingParams
  return axios.post(`dynamicform/table/pageParameterEntList`, {
    cantonCode,
    taskId,
    formId,
    page: pageIndex,
    pageSize
  })
}

/**
 * @title 导出动态表单数据台账excel
 * @param {} 
 * @return {}
 */
const exportDynamicData = () => {
  let baseURL = appSettings.ptl.serviceSiteRootUrl.replace('/ptl','')
  return baseURL + service + '/service/spsarchive/wasteSaltInfoController/exportMandatorytaskProgress'
}

/**
 * @title 获取动态表单统计（指强制任务相关）
 * @return {}
 */
const queryDynamicStatistics = (queryParams) => {
  return axios.post(`${service}service/spsarchive/wasteSaltInfoController/queryMandatorytaskStatistics`, {
    queryParams
  })
}

/**
 * 获取动态表单统计（全部表单任务）
 * */
const getDynamicData = (queryParams) => {
  return axios.post(`${service}service/disclosurebylaw/disclosureByLawFillStatisticsController/getDynamicData`, {
    queryParams
  })
}

/**
 * @title 导出动态表单统计
 * @return {}
 */
const exportDynamicStatistics = () => {
  let baseURL = appSettings.ptl.serviceSiteRootUrl.replace('/ptl','')
  return baseURL + service + '/service/spsarchive/wasteSaltInfoController/exportMandatorytaskStatistics'
}

const getFirstUserCantonList = () => {
  return axios.post(`/coms/service/userCanton/getFirstUserCantonList`, {
    
  });
};

/**
 * @title 开启删除和编辑的权限
 * @param {object} params
 * @return {}
 */
 const openselfversion = (params) => {
  return axios.postForm(`${service}service/bas/temporary/TemporayController/openselfversion`, {
    ...params,
  })
}

/**
 * @title 关闭删除和编辑的权限
 * @param {object} params
 * @return {}
 */
 const closeselfversion = (params) => {
  return axios.postForm(`${service}service/bas/temporary/TemporayController/closeselfversion`, {
    ...params,
  })
}

module.exports = {
  getDynamicData,
  queryBusinessTagList,
  pageDisclosureByLawAccountModel,
  exportDisclosureByLawAccountExcel,
  queryPublicEnterpriseList,
  getIpAccessNumByServiceName,
  queryDynamicData,
  pageParameterEntList,
  exportDynamicData,
  queryDynamicStatistics,
  exportDynamicStatistics,
  pageDisclosureByLawAccountModelNew,
  exportDisclosureByLawAccountExcelNew,
  getFirstUserCantonList,
  openselfversion,
  closeselfversion
}
