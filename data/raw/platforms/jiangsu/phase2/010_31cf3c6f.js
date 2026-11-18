const VuePage = require('../../../../common/basePage/vuePage.js')
const appSettings = require('../../../../../common/appSettings.js')

const fwCore = VuePage.fw.core

const { queryPublicEnterpriseBySpNameAndCreditCode, queryPublicEnterpriseListBySpNameAndCreditCode } = require('../../service/index.js')
var $ = require("comjs:jquery");
require('./index.css')
require('../../components/adaptProvider.js')
const govPath = 'http://ywxt.sthjt.jiangsu.gov.cn:'
const path = VuePage.getPath(module);

// 继承基类
class Page extends VuePage {
	constructor() {
		super()
	}

	onCreate() {
		this.setDefine(require, exports, module)
		let me = this
		me.vars = {}

		let template = require('./index.html')
		let vueConfig = {
			template: template,
			data() {
				return {
					path: path,
					keywords: '',
					imgPath: `${appSettings.sps.webSiteRootUrl}/web/sps/views/yfpl/assets/img/`,
					menuList: [
						{
							icon: 'icon-face2.png',
							name: '企业"环保脸谱"',
							url: 'https://hblp.jsshbt.cn/shencai-envfacial-web/web/view/facialDetail/facialDetail.html',
							active: 1
						},
						{
							icon: 'icon-publish.png',
							name: '自行监测信息发布',
							url: `https://hblp.jsshbt.cn/spsarchive-webapp/web/viewRunner.html?viewId=./sps/views/yfpl/views/infoPublic/index.js`,
							active: 0
						},
						{
							icon: 'icon-sp.png',
							name: '企业信息依法披露',
							url: `${govPath}18181/spsarchive-webapp/web/jump.html`,
							active: 0
						},
						{
							icon: 'icon-permit.png',
							name: '环保信用评价',
							url: `${govPath}18384/jdc_credit_html/credit.html`,
							active: 0
						},
						{
							icon: 'icon-punish.png',
							name: '行政处罚与许可双公示',
							url: `${govPath}9081/sgs/business/sgs/wzsgs/sgscontroller/index`,
							active: 0
						},
						{
							icon: 'icon-clean.png',
							name: '清洁生产信息化公告',
							url: `${govPath}18181/shencai-fillingsystem-web/web/viewRunner.html?viewId=./fillingsystem/cleanProduct/views/public/list/index.js`,
							active: 0
						},
						{
							icon: 'icon-soil.png',
							name: '土壤从业单位及专家库',
							url: `${govPath}8081/shencai-soil-web/web/viewRunner.html?viewId=${govPath}8081/shencai-soil-web/web/page/index/index.js`,
							active: 0,
						},
						{
							icon: 'icon-institution.png',
							name: '生态环境监测技术服务机构管理',
							url: `https://batb.cnemc.cn:8081/?province=320000`,
							active: 0,
						},
					],
					searchModule: {
						model: '',
						options: [],
						loading: false,
						versionID: '',
						cleanVersionID: '',
						spCode: ''
					},
					curIndex: '',
					curRow: {},
					captchaIns: false,
					scrollStep: 200, // 每次滚动的像素数
					yanzmData: {
						traceImage: '',
						traceValue: '',
						traceKey: ''
					},
				}
			},
			created() {
				this.urlParams = this.getParams() || {}
				document.title = '信息公开平台'
			},
			mounted() {
			},
			methods: {
				openICP() {
					window.open(`https://beian.miit.gov.cn/`)
				},
				openPolice() {
					window.open(`http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=32010602010370`)
				},
				openZF() {
					window.open(`https://bszs.conac.cn/sitename?method=show&id=105DEDFB7C8921CDE053012819AC10D5`)
				},
				openFindError() {
					window.open('https://zfwzgl.www.gov.cn/exposure/jiucuo.html?site_code=3200000043&url=http%3A%2F%2Fsthjt.jiangsu.gov.cn%2F')
				},
				searchMethod(query) {
					this.searchModule.loading = true
					queryPublicEnterpriseBySpNameAndCreditCode(query)
						.then(res => {
							if (!res.data) {
								this.searchModule.options = []
								return
							}
							const { spCode, spName, versionID } = res.data
							this.searchModule.loading = false
							this.searchModule.versionID = versionID
							this.searchModule.options = [
								{
									label: query === spName ? spName : `${spName}(${query})`,
									value: spCode
								}
							]
						})
						.finally(() => (this.searchModule.loading = false))
				},
				keyChange() {
					if (this.searchModule.model) {
						queryPublicEnterpriseListBySpNameAndCreditCode(this.searchModule.model).then(res => {
							if (!res.data) {
								this.searchModule.options = []
								return
							}
							this.searchModule.options = res.data.map(item => {
								return {
									label: item.spName,
									value: item.spCode,
									...item
								}
							})
							this.searchModule.loading = false
							// this.searchModule.versionID = versionID
							// this.searchModule.spCode = spCode
							// this.searchModule.cleanVersionID = cleanVersionID
						})
					} else {
						this.searchModule.options = []
					}
				},
				enter(index) {
					this.curIndex = index
				},
				leave(index) {
					this.curIndex = -1
				},
				verification(item) {
					var vm = this;
					if(!item.spCode){
						return
					}
					vm.curRow = item;
					$.ajax({
						type: "get",
						dataType: "json",
						async: true,
						url: yazhengWebSiteRootUrl + 'api/external/trace/getcaptcha',
						data: { },
						success: function (resultData) {
							//赋值
							vm.yanzmData.traceImage = resultData.data.traceImage;//赋值返回数据
							vm.yanzmData.traceKey = resultData.data.traceKey;//赋值返回数据
							vm.yanzmData.traceValue = '';
							vm.captchaIns = true;
						},
						complete: function () {
							vm.loading = false;
						}
					})
				},
				initCaptch() {
					const host = `https://hblp.jsshbt.cn/spsarchive-webapp/web`
					let url = `${host}/viewRunner.html?viewId=./sps/views/enterprisePublic/index.js`
					url = fwCore.util.UrlUtils.addParams(url, {
						spCode: this.curRow.spCode,
						traceKey: this.yanzmData.traceKey,
						traceValue: this.yanzmData.traceValue,
					});
					this.queryPublicAnnualReport().then(res => {
						window.open(url);
						this.captchaIns = false;
					})
				},
				queryPublicAnnualReport() {
					let vm = this
					return new Promise((resolve,reject) => {
						$.ajax({
							type: "POST",
							contentType: "application/json; charset=utf-8",
							url: yazhengWebSiteRootUrl + '/api/external/enterprise/querypollutionbasicinfo',
							data: JSON.stringify({
								spCode: this.curRow.spCode,
								traceKey: this.yanzmData.traceKey,
								traceValue: this.yanzmData.traceValue,
							}),
							success:  (res) =>{
								if(res.status == '1'){
									resolve()
								}else{
									vm.$Message.error(res.info);
									reject()
								}
							}
						})
					})
				},
				search() {
					const url = `${govPath}18181/spsarchive-webapp/web/viewRunner.html?viewId=${govPath}18181/spsarchive-webapp/web/sps/views/yfpl/views/result/index.js`
					let params = `&spCode=${this.searchModule.model}`
					if (this.searchModule.versionID) {
						params += `&versionId=${this.searchModule.versionID}`
					}
					window.open(url + params)
				},
				goPage(val) {
					window.open(val.url)
				},
				handleChange(val) {
					this.menuList.forEach(item => {
						if (item.name === val.name) {
							item.active = 1
						} else {
							item.active = 0
						}
					})
				},
				scrollLeft() {
					const container = this.$refs.scrollContainer;
					container.scrollLeft = Math.max(0, container.scrollLeft - this.scrollStep);
				},
				scrollRight() {
					const container = this.$refs.scrollContainer;
					container.scrollLeft = Math.min(
						container.scrollWidth - container.clientWidth,
						container.scrollLeft + this.scrollStep
					);
				},
			}
		}
		me.createVue(vueConfig)
	}
}

module.exports = Page
