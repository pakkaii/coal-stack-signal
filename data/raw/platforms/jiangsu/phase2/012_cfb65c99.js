const VuePage = require("../../../../common/basePage/vuePage.js");
const appSettings = require("../../../../../common/appSettings.js");

const fwCore = VuePage.fw.core;
let moment = require("../../../../modules/moment/moment.js");
var $ = require("comjs:jquery");
const { queryPublicEnterpriseList } = require("../../service/ledger.js");
const { loadScript } = require("../../utils/common.js");
require("../../components/adaptProvider.js");
require("./index.css");
const path = VuePage.getPath(module);
const govPath = location.origin.indexOf('https://hblp.jsshbt.cn') > -1 ? "https://hblp.jsshbt.cn/" : "http://ywxt.sthjt.jiangsu.gov.cn:";
// 继承基类
class Page extends VuePage {
  constructor() {
    super();
  }

  onCreate() {
    this.setDefine(require, exports, module);
    let me = this;
    me.vars = {};

    let template = require("./index.html");
    let vueConfig = {
      template: template,
      data() {
        return {
          path: path,
          loading: false,
          imgPath: `${appSettings.sps.webSiteRootUrl}/web/sps/views/yfpl/assets/img/`,
          cantonList: [
            { name: "全部", code: "320000", active: 1 },
            { name: "南京", code: "320100", active: 0 },
            { name: "无锡", code: "320200", active: 0 },
            { name: "徐州", code: "320300", active: 0 },
            { name: "常州", code: "320400", active: 0 },
            { name: "苏州", code: "320500", active: 0 },
            { name: "南通", code: "320600", active: 0 },
            { name: "连云港", code: "320700", active: 0 },
            { name: "淮安", code: "320800", active: 0 },
            { name: "盐城", code: "320900", active: 0 },
            { name: "扬州", code: "321000", active: 0 },
            { name: "镇江", code: "321100", active: 0 },
            { name: "泰州", code: "321200", active: 0 },
            { name: "宿迁", code: "321300", active: 0 },
          ],
          queryParams: {
            keyword: "",
            cantonCode: "",
          },
          pagingParams: {
            pageIndex: 1,
            pageSize: 10,
          },
          total: 0,
          tableData: [],
          tableColumns: [
            {
              key: "fullName",
              title: "行政区",
              width: 200,
              tooltip: true,
              render: (h, params) => {
                let fullName = params.row.fullName;
                let newFullName = "";
                if (fullName && fullName.length > 10) {
                  newFullName = fullName.substring(0, 10) + "...";
                } else if (fullName) {
                  newFullName = fullName;
                } else {
                  newFullName = fullName;
                }
                return h(
                  "Tooltip",
                  {
                    props: {
                      transfer: true,
                    },
                  },
                  [
                    newFullName,

                    h(
                      "span",
                      {
                        slot: "content",

                        style: {
                          whiteSpace: "normal",
                          wordBreak: "break-all",
                        },
                      },
                      fullName
                    ),
                  ]
                );
                //return h("span", {}, params.row.fullName || "--");
              },
            },
            {
              key: "spName",
              title: "企业名称",
              tooltip: true,
              render: (h, params) => {
                let spName = params.row.spName;
                let newSpName = "";
                if (spName && spName.length > 20) {
                  newSpName = spName.substring(0, 20) + "...";
                } else if (spName) {
                  newSpName = spName;
                } else {
                  newSpName = spName;
                }
                return h("Tooltip", {}, [
                  newSpName,
                  h(
                    "span",
                    {
                      slot: "content",
                      style: {
                        whiteSpace: "normal",
                        wordBreak: "break-all",
                      },
                    },
                    spName
                  ),
                ]);
              },
              //   render: (h, params) => {
              //     return h(
              //       "span",
              //       {
              //         // style: {
              //         //   cursor: 'pointer',
              //         //   color: '#3399ff'
              //         // },
              //         // on: {
              //         //   click: () => {
              //         //     this.goSp(params.row)
              //         //   }
              //         // }
              //       },
              //       params.row.spName || "--"
              //     );
              //   },
            },
            {
              key: "creditCode",
              title: "统一社会信用代码",
              width: 200,
              render: (h, params) => {
                return h("div", {}, params.row.creditCode || "--");
              },
            },
            {
              key: "spUnifiedCode",
              title: "排污许可证代码",
              width: 220,
              render: (h, params) => {
                return h("div", {}, params.row.spUnifiedCode || "--");
              },
            },
            {
              key: "indName",
              title: "国民经济行业",
              width: 280,
              render: (h, params) => {
                return h(
                  "div",
                  {},
                  params.row.indName
                    ? `${params.row.indName}(${params.row.indCode})`
                    : "--"
                );
              },
            },
            {
              key: "",
              title: "操作",
              width: 120,
              render: (h, params) => {
                return h(
                  "div",
                  {
                    style: {
                      cursor: "pointer",
                      color: "#3399ff",
                    },
                    on: {
                      click: () => {
                        this.verification(params.row);
                      },
                    },
                  },
                  "查看详情"
                );
              },
            },
          ],

          captchaIns: false,
          curRow: {},
          yanzmData: {
            traceImage: '',
            traceValue: '',
            traceKey: ''
          },
        };
      },
      computed: {},
      created() {
        this.urlParams = this.getParams() || {};
        document.title = "江苏企业“环保脸谱”信息公开";
      },
      mounted() {
        this.getData();
      },
      methods: {
        initCaptch() {
          let vm = this;
          this.openDetail();
        },
        verification(item) {
          var vm = this;
          if(item && item.spCode){
            this.curRow = item;
          }
          $.ajax({
            type: "get",
            dataType: "json",
            async: true,
            // url: "https://hblp.jsshbt.cn/external-project/api/external/trace/getcaptcha",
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
        getData() {
          this.loading = true;
          queryPublicEnterpriseList(this.queryParams, this.pagingParams)
            .then((res) => {
              if (res.status !== "1") return;
              const { dataList, pagingParams } = res.data;
              this.tableData = dataList.map(item => {
                return {
                  ...item,
                  fullName: item.fullName && item.fullName.replace('江苏省-','') || ''
                }
              })
              this.total = pagingParams.totalCount;
            })
            .finally(() => (this.loading = false));
        },
        search() {
          this.pagingParams.pageIndex = 1;
          this.getData();
        },
        clear() {
          this.queryParams.keyword = "";
        },
        goSp(val) {
          const url = `http://218.94.78.91:18181/shencai-qd-web//web/psp/mainRunner/3ef0f30915854edd8151112fba487fe5?ticket=${this.urlParams.ticket}&spCode=${val.spCode}`;
          window.open(url);
        },
        openFindError() {
          window.open(
            "https://zfwzgl.www.gov.cn/exposure/jiucuo.html?site_code=3200000043&url=http%3A%2F%2Fsthjt.jiangsu.gov.cn%2F"
          );
        },
        openDetail(validate) {
          let url
          if (location.origin.indexOf('https://hblp.jsshbt.cn') > -1) { // 自行监测-密评情况
            url = `https://hblp.jsshbt.cn/ptl/web/viewRunner.html?viewId=https://hblp.jsshbt.cn/spsarchive-webapp/web/sps/views/enterprisePublic/index.js`
          } else {
            const host = `${govPath}18181/spsarchive-webapp/web`;
            // const host = `${appSettings.sps.webSiteRootUrl}web`
            url = `${host}/viewRunner.html?viewId=${host}/sps/views/enterprisePublic/index.js`;
          }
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
              // url: "https://hblp.jsshbt.cn/external-project/api/external/enterprise/querypollutionbasicinfo",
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
        handleChange(val) {
          if (val.code === this.queryParams.cantonCode) return;
          this.cantonList.forEach((item) => {
            if (item.name === val.name) {
              item.active = 1;
            } else {
              item.active = 0;
            }
          });
          this.queryParams.cantonCode = val.code;
          this.search();
        },
        handlePageChange(val) {
          this.pagingParams.pageIndex = val;
          this.getData();
        },
        openICP() {
					window.open(`https://beian.miit.gov.cn/`)
				},
        openPolice() {
					window.open(`http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=32010602010370`)
				},
        openZF() {
					window.open(`https://bszs.conac.cn/sitename?method=show&id=105DEDFB7C8921CDE053012819AC10D5`)
				},
      },
    };
    me.createVue(vueConfig);
  }
}

module.exports = Page;
