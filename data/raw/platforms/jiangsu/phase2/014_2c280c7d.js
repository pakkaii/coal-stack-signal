(function (global, undefined) {
    global = global || window;

    var appSettings = {};

    var setValue = function (obj, keyPath, value) {
        var key = keyPath;
        var lastObj = obj;
        var lastKey = key;
        var keys = key.split(".");
        for (var i = 0; i < keys.length; i++) {
            key = keys[i];
            if (!obj[key]) {
                obj[key] = {};
            };
            lastObj = obj;
            lastKey = key;
            obj = lastObj[lastKey];
        };
        lastObj[lastKey] = value;
    };

    var getValue = function (obj, keyPath) {
        keyPath = keyPath || "";
        if (keyPath.length == 0) {
            return obj;
        };
        var value;
        try {
            value = eval("(obj." + keyPath + ")");
        } catch (ex) {
            value = undefined;
        };
        return value;
    };
    setValue(global, "appSettings", appSettings);
    setValue(global, "appSettingsExt", appSettings);
    var timeStamp = "1724138993442";
    var webSiteRootUrl = "";
    var serviceSiteRootUrl = "";

    var AppSettingsUtils = {
        getWebSiteRootUrl: function () {
            if (webSiteRootUrl != undefined && webSiteRootUrl != null && webSiteRootUrl.length > 0) {
                return webSiteRootUrl;
            };

            var url = window.location.href;
            var urlInfo = null;
            var regex = /^((\w+):\/\/)?((\w+):?(\w+)?@)?([^\/\?:]+):?(\d+)?(\/?[^\?#]+)?\??([^#]+)?#?(\w*)/;
            var regexArray = regex.exec(url);
            if (regexArray != undefined && regexArray != null && regexArray.length) {
                urlInfo = {};
                var fieldChineseNameArray = ["地址", "", "协议", "", "用户名", "密码", "主机", "端口", "路径", "查询字符串", "锚点"];
                var fieldNameArray = ["url", "", "protocol", "usernamePassword", "username", "password", "hostname", "port", "filePath", "query", "fragment"];
                for (var i = 0; i < regexArray.length; i++) {
                    urlInfo[fieldNameArray[i]] = regexArray[i];
                };
                if (urlInfo.query == undefined || urlInfo.query == null) {
                    urlInfo.query = "";
                };
                if (urlInfo.usernamePassword == undefined || urlInfo.usernamePassword == null) {
                    urlInfo.usernamePassword = "";
                };
                var portString = "";
                if (urlInfo.port != undefined && urlInfo.port != null && urlInfo.port.length > 0) {
                    portString = ":" + urlInfo.port;
                };
                var filePathString = "";
                if (urlInfo.filePath != undefined && urlInfo.filePath != null && urlInfo.filePath.length > 0) {
                    filePathString = urlInfo.filePath;
                };
                urlInfo.rootPath = urlInfo.protocol + "://" + urlInfo.hostname + portString;
                urlInfo.rootUrl = urlInfo.rootPath + "/";
                urlInfo.fileFullPath = urlInfo.protocol + "://" + urlInfo.hostname + portString + filePathString;
            };
            var strArray = urlInfo.filePath.split("/");
            if (strArray.length > 1) {
                webSiteRootUrl = urlInfo.rootUrl + strArray[1] + "/";
            };
            return webSiteRootUrl;
        },
        getServiceSiteRootUrl: function () {
            if (serviceSiteRootUrl != undefined && serviceSiteRootUrl != null && serviceSiteRootUrl.length > 0) {
                return serviceSiteRootUrl;
            };
            serviceSiteRootUrl = AppSettingsUtils.getWebSiteRootUrl();
            return serviceSiteRootUrl;
        }
    };
    appSettings.AppSettingsUtils = AppSettingsUtils;

    appSettings.common = {
        timeStamp: timeStamp,
        webSiteRootUrl: AppSettingsUtils.getWebSiteRootUrl(),
        serviceSiteRootUrl: AppSettingsUtils.getServiceSiteRootUrl()
    };

    if (appSettings.common.webSiteRootUrl.indexOf("https://10.32.203.130:8180") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        appSettings.sps = {
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            profile: 'haimen',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            cantonCode: '320000',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("10.32.20") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        proxyPort = '8181';
        yyydRootUrl = 'htttp://10.32.202.193:10035';
        viewRunnerUrl = 'http://10.32.203.130:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        proxyHost = '10.32.203.130';
        proxyRootUrl = 'http://10.32.203.130:8181';
        topTitle = '江苏企业“环保脸谱”';
        cspParseWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        cspWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        yyydSpRootUrl = 'http://10.32.202.193:10035';
        ghsjkurl = 'http://10.32.200.58:18847/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            downMethod: 'service/sys/file/upload/download/',
            uploadMethod: 'service/sys/file/upload/upload/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            remove: 'service/sys/file/upload/remove',
            appKey: 'accessKey',
        };
        appSettings.yj = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://10.32.203.130:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
        };
        appSettings.yyyd = {
            serviceSiteRootUrl: 'htttp://10.32.202.193:10035/spsarchive-webapp/',
            webSiteRootUrl: 'htttp://10.32.202.193:10035/spsarchive-webapp/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mobile/',
        };
        appSettings.ptl = {
            viewRunnerUrl: '213123',
            ssoPtlLoginUrl: 'http://10.32.203.130:8181/ptl',
            webSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
            ssoServerLoginUrl: 'http://10.32.203.130:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://10.32.203.130:8181/jeecg/',
        };
        appSettings.dbm = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter/',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://10.32.200.58:18847/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://10.32.203.130:8181/cse/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/cse/',
        };
        appSettings.sps = {
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            profile: 'haimen',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            cantonCode: '320000',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/coms/',
            webSiteRootUrl: 'http://10.32.203.130:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("218.94.78.") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-qd-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        esiWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '18181';
        webSiteRootUrl = 'http://218.94.78.91:18181/coms/';
        proxyHost = '218.94.78.91';
        hanheLoginUrl = 'http://218.94.78.78:13000/portal/platform/index.do';
        proxyRootUrl = 'http://218.94.78.91:18181';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-hjzl/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-auth-web',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/sxyd/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://218.94.78.91:18181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/zxxd/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-alarm-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://218.94.78.91:18181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-tlbDeclare-web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://218.94.78.91:18181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://218.94.78.91:18181/ptl',
            webSiteRootUrl: 'http://218.94.78.91:18181/ptl/',
            ssoServerLoginUrl: 'http://218.94.78.91:18181/shencai-sso/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/ptl/',
           serviceSiteRootUrl49: 'http://49.77.204.12:18181/ptl/',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://218.94.78.91:18181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-dbcenter/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-esa/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'http://218.94.78.91:18181ptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://218.94.78.91:18181/cse/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/coms/',
            webSiteRootUrl: 'http://218.94.78.91:18181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("192.168.5.") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://10.32.202.193:10035';
        viewRunnerUrl = 'http://10.32.203.130:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        tlbWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-tlb-web/';
        mpYyydRootUrl = 'https://10.32.203.19:8680';
        mpviewRunnerUrl = 'https://10.32.203.19:8680/shencai-qd-web/web/csp/comjs/viewRunner.html';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '8181';
        webSiteRootUrl = 'http://10.32.203.130:8181/coms';
        proxyHost = '10.32.203.130';
        hanheLoginUrl = 'http://10.32.201.251/portal/platform/index.do';
        proxyRootUrl = 'http://10.32.203.130:8181';
        yyydComsRootUrl = 'http://10.32.203.140:8089/';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://10.32.202.193:10035';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://10.32.203.130:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://10.32.202.193:10035/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
        };
        appSettings.mp = {
            yyydSp: 'null',
            coms: 'null',
            yyyd: 'null',
            yyyd: 'null',
            coms: 'null',
            yyydSp: 'null',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://10.32.203.130:8181/ptl',
            webSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
            ssoServerLoginUrl: 'http://10.32.203.130:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
        };
        appSettings.shencai = {
            underground: 'null',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://10.32.203.130:8181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: '${ghsjkurl}',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://10.32.203.130:8181/cse/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/coms/',
            webSiteRootUrl: 'http://10.32.203.130:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("ywxt.sthjt.jiangsu.gov.") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-qd-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        esiWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '18181';
        webSiteRootUrl = 'http://218.94.78.91:18181/coms/';
        proxyHost = '218.94.78.91';
        hanheLoginUrl = 'http://218.94.78.78:13000/portal/platform/index.do';
        proxyRootUrl = 'http://218.94.78.91:18181';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://218.94.78.91:18181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        yazhengWebSiteRootUrl = 'https://hblp.jsshbt.cn/external-project/';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-hjzl/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-auth-web',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/sxyd/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://218.94.78.91:18181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/zxxd/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-alarm-web/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://218.94.78.91:18181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-tlbDeclare-web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://218.94.78.91:18181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://218.94.78.91:18181/ptl',
            webSiteRootUrl: 'http://218.94.78.91:18181/ptl/',
            ssoServerLoginUrl: 'http://218.94.78.91:18181/shencai-sso/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/ptl/',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://218.94.78.91:18181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-dbcenter/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-esa/',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'http://218.94.78.91:18181ptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://218.94.78.91:18181/cse/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://ywxt.sthjt.jiangsu.gov.cn:18181/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://218.94.78.91:18181/coms/',
            webSiteRootUrl: 'http://218.94.78.91:18181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://218.94.78.91:18181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("49.77.204.") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'http://49.77.204.12:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-qd-web/';
        tlbWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-tlb-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        fillingsystem = 'http://49.77.204.12:18181/shencai-fillingsystem-web/';
        esiWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '18181';
        webSiteRootUrl = 'http://49.77.204.12:18181/coms/';
        proxyHost = '49.77.204.12';
        hanheLoginUrl = 'http://218.94.78.78:13000/portal/platform/index.do';
        proxyRootUrl = 'http://49.77.204.12:18181';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        esiWebSiteRootUrlBig = 'http://49.77.204.12:18181/shencai-esi-big';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-hjzl/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-auth-web',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://49.77.204.12:18181/sxyd/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://49.77.204.12:18181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://49.77.204.12:18181/zxxd/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-alarm-web/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://49.77.204.12:18181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-tlbDeclare-web',
        };
        appSettings.tzwly = {
            webSiteRootUrl: 'http://49.77.204.12:18181/tzwly/comjs',
        };
        appSettings.facebook = {
            web: 'http://49.77.204.12:18181/ptl/web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://49.77.204.12:18181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://49.77.204.12:18181/ptl',
            webSiteRootUrl: 'http://49.77.204.12:18181/ptl/',
            ssoServerLoginUrl: 'http://49.77.204.12:18181/shencai-sso/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/ptl/',
			serviceSiteRootUrl49: window.location.origin + '/ptl/',       
        };
        appSettings.shencai = {
            underground: 'null',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://49.77.204.12:18181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-dbcenter/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-bigdataplatform-web/',
        };
        appSettings.spsarchive = {
            webapp: 'null',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-esa/',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'http://49.77.204.12:18181/ptl-zf/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cse/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://49.77.204.12:18181/spsarchive-webapp/',
            webSiteRootUrl: 'http://49.77.204.12:18181/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://49.77.204.12:18181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/spsarchive-webapp-zf/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://49.77.204.12:18181/coms/',
            webSiteRootUrl: 'http://49.77.204.12:18181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("172.26.198.") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'http://172.26.198.96:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-qd-web/';
        tlbWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-tlbDeclare-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        esiWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '8181';
        webSiteRootUrl = 'http://172.26.198.96:8181/coms/';
        proxyHost = '172.26.198.96';
        hanheLoginUrl = 'http://10.32.201.251/portal/platform/index.do';
        proxyRootUrl = 'http://172.26.198.96:8181';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-auth-web',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/sxyd/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://172.26.198.96:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/zxxd/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://172.26.198.96:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-tlbDeclare-web',
        };
        appSettings.tzwly = {
            webSiteRootUrl: 'http://172.26.198.96:8181/tzwly/comjs',
        };
        appSettings.facebook = {
            web: 'http://172.26.198.96:8181/ptl/web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://172.26.198.96:8181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://172.26.198.96:8181/ptl',
            webSiteRootUrl: 'http://172.26.198.96:8181/ptl/',
            ssoServerLoginUrl: 'http://172.26.198.96:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/ptl/',
        };
        appSettings.shencai = {
            underground: 'null',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://172.26.198.96:8181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-dbcenter/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-esa/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'http://172.26.198.96:8181ptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://172.26.198.96:8181/cse/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-fillingsystem-web',
            big: 'http://172.26.198.96:8181/shencai-fillingsystem-web-big/',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/coms/',
            webSiteRootUrl: 'http://172.26.198.96:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("https://172.26.198.96:8183") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'http://172.26.198.96:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-qd-web/';
        tlbWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-tlbDeclare-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        esiWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '8181';
        webSiteRootUrl = 'http://172.26.198.96:8181/coms/';
        proxyHost = '172.26.198.96';
        hanheLoginUrl = 'http://10.32.201.251/portal/platform/index.do';
        proxyRootUrl = 'http://172.26.198.96:8181';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-auth-web',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/sxyd/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://172.26.198.96:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://172.26.198.96:8181/zxxd/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://172.26.198.96:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-tlbDeclare-web',
        };
        appSettings.tzwly = {
            webSiteRootUrl: 'http://172.26.198.96:8181/tzwly/comjs',
        };
        appSettings.facebook = {
            web: 'http://172.26.198.96:8181/ptl/web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://172.26.198.96:8181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://172.26.198.96:8181/ptl',
            webSiteRootUrl: 'http://172.26.198.96:8181/ptl/',
            ssoServerLoginUrl: 'http://172.26.198.96:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/ptl/',
        };
        appSettings.shencai = {
            underground: 'null',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://172.26.198.96:8181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-dbcenter/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-esa/',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'http://172.26.198.96:8181ptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://172.26.198.96:8181/cse/',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://172.26.198.96:8181/spsarchive-webapp-zf/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-fillingsystem-web',
            big: 'http://172.26.198.96:8181/shencai-fillingsystem-web-big/',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://172.26.198.96:8181/coms/',
            webSiteRootUrl: 'http://172.26.198.96:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://172.26.198.96:8181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("hblp.jsshbt.cn") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://218.94.78.91:18181';
        viewRunnerUrl = 'https://hblp.jsshbt.cn/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'https://hblp.jsshbt.cn/shencai-qd-web/';
        mpviewRunnerUrl = 'https://218.94.78.91:18181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        esiWebSiteRootUrl = 'https://hblp.jsshbt.cn/shencai-esi/';
        ghsjkurl = 'http://218.94.78.63:10116/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '18181';
        webSiteRootUrl = 'https://hblp.jsshbt.cn/coms/';
        proxyHost = 'hblp.jsshbt.cn';
        hanheLoginUrl = 'http://218.94.78.78:13000/portal/platform/index.do';
        proxyRootUrl = 'https://hblp.jsshbt.cn';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'https://hblp.jsshbt.cn/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        yazhengWebSiteRootUrl = 'https://hblp.jsshbt.cn/external-project/';
        appSettings.msg = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-sys-msg-web/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-hjzl/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-auth-web',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/sxyd/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-sys-msg-web/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-yjpt-web/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-qd-web/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/zxxd/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-alarm-web/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/mlsc-dataoper/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-tlbDeclare-web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'https://hblp.jsshbt.cn/ptl',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/ptl/',
            ssoServerLoginUrl: 'https://hblp.jsshbt.cn/shencai-sso/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/ptl/',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-dbcenter/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-esa/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'https://hblp.jsshbt.cnptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/cse/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-fillingsystem-web',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/coms/',
            webSiteRootUrl: 'https://hblp.jsshbt.cn/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("hblp.jsemc.com.cn") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        viewRunnerUrl = 'https://hblp.jsemc.com.cn/shencai-qd-web/web/csp/comjs/viewRunner.html';
        cspParseWebSiteRootUrl = 'https://hblp.jsemc.com.cn/shencai-qd-web/';
        esiWebSiteRootUrl = 'https://hblp.jsemc.com.cn/shencai-esi/';
        proxyPort = '18181';
        webSiteRootUrl = 'https://hblp.jsemc.com.cn/coms/';
        proxyHost = 'hblp.jsemc.com.cn';
        hanheLoginUrl = 'http://218.94.78.78:13000/portal/platform/index.do';
        proxyRootUrl = 'https://hblp.jsemc.com.cn';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'https://hblp.jsemc.com.cn/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://49.77.204.12:18181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://49.77.204.12:18181';
        appSettings.msg = {
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-sys-msg-web/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-hjzl/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-auth-web',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/sxyd/',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-sys-msg-web/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://218.94.78.91:18181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-yjpt-web/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-qd-web/',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/zxxd/',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://218.94.78.91:18181/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-alarm-web/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/mlsc-dataoper/',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/mlsc-dataoper/',
        };
        appSettings.tlbDeclare = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-tlbDeclare-web',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'https://hblp.jsemc.com.cn/ptl',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/ptl/',
            ssoServerLoginUrl: 'https://hblp.jsemc.com.cn/shencai-sso/',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/ptl/',
			serviceSiteRootUrl49: window.location.origin + '/ptl/',
       
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-dbcenter/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://218.94.78.63:10116/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-esa/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-esa/',
        };
        appSettings.ptlzf = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/ptl/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
            serviceSiteRootUrl: 'http://49.77.204.12:18181/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/cse/',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-fillingsystem-web',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'https://hblp.jsemc.com.cn/coms/',
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'https://hblp.jsemc.com.cn/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("10.32.203.19") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        yyydRootUrl = 'http://10.32.202.193:10035';
        viewRunnerUrl = 'http://10.32.203.130:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        tlbWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-tlb-web/';
        mpYyydRootUrl = 'https://10.32.203.19:8680';
        mpviewRunnerUrl = 'https://10.32.203.19:8680/shencai-qd-web/web/csp/comjs/viewRunner.html';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        proxyPort = '8181';
        webSiteRootUrl = 'http://10.32.203.130:8181/coms';
        proxyHost = '10.32.203.130';
        hanheLoginUrl = 'http://10.32.201.251/portal/platform/index.do';
        proxyRootUrl = 'http://10.32.203.130:8181';
        yyydComsRootUrl = 'http://10.32.203.140:8089/';
        topTitle = '江苏企业“环保脸谱”';
        cspWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        pdpWebSiteRootUrl = 'http://172.26.198.96:8181/shencai-pdp-web-pwxkz/';
        yyydSpRootUrl = 'http://10.32.202.193:10035';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            uploadMethod: 'service/sys/file/upload/upload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            appKey: 'accessKey',
            recordWebSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            downMethod: 'service/sys/file/upload/download/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            remove: 'service/sys/file/upload/remove',
        };
        appSettings.yj = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://10.32.203.130:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
        };
        appSettings.yyyd = {
            webSiteRootUrl: 'http://10.32.202.193:10035/spsarchive-webapp/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/spsarchive-webapp/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
        };
        appSettings.mp = {
            yyydSp: 'null',
            coms: 'null',
            yyyd: 'null',
            yyyd: 'null',
            coms: 'null',
            yyydSp: 'null',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mobile/',
        };
        appSettings.ptl = {
            ssoPtlLoginUrl: 'http://10.32.203.130:8181/ptl',
            webSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
            ssoServerLoginUrl: 'http://10.32.203.130:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
        };
        appSettings.shencai = {
            underground: 'null',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://10.32.203.130:8181/jeecg/',
        };
        appSettings.dbm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter',
        };
        appSettings.ghsjk = {
            websiteRootUrl: '${ghsjkurl}',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://10.32.203.130:8181/cse/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/cse/',
        };
        appSettings.sps = {
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            profile: 'haimen',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonCode: '320000',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
        };
        appSettings.fillingsystem = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-fillingsystem-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-fillingsystem-web',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/coms/',
            webSiteRootUrl: 'http://10.32.203.130:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bsp-web/',
        };

    };

    if (appSettings.common.webSiteRootUrl.indexOf("10.32.202") != -1) {
        emergWebSiteRootUrl = '${proxyRootUrl}/shencai-emergency-web/';
        proxyPort = '8181';
        yyydRootUrl = 'htttp://10.32.202.193:10035';
        viewRunnerUrl = 'http://10.32.203.130:8181/shencai-qd-web/web/csp/comjs/viewRunner.html';
        proxyHost = '10.32.203.130';
        proxyRootUrl = 'http://10.32.203.130:8181';
        topTitle = '江苏企业“环保脸谱”';
        cspParseWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        cspWebSiteRootUrl = 'http://10.32.203.130:8181/shencai-qd-web/';
        yyydSpRootUrl = 'http://10.32.202.193:10035';
        ghsjkurl = 'http://10.32.200.58:18847/shencai-ghsjk-web/';
        mapJumpUrl = 'http://218.94.78.91:18181/shencai-qd-web/web/psp/mainRunner/e98b3de4de404211898a503848b73466?ticket=testTicket&dataSourceType=2';
        appSettings.msg = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
        };
        appSettings.dsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dsp-web/',
        };
        appSettings.csp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-csp-web/',
        };
        appSettings.hjzl = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-hjzl/',
        };
        appSettings.auth = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-auth-web/',
        };
        appSettings.sxyd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/sxyd/',
        };
        appSettings.descision = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-compdecision-web/',
        };
        appSettings.bi = {
            webSiteRootUrl: 'http://218.94.78.90:8001/bi/',
        };
        appSettings.sys = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-msg-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-sys-web/',
        };
        appSettings.psp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-psp-web/',
        };
        appSettings.hblp = {
            webSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web',
            serviceSiteRootUrl: 'https://hblp.jsshbt.cn/shencai-envfacial-web/',
        };
        appSettings.fileServer = {
            queryList: 'service/sys/file/upload/queryList',
            downMethod: 'service/sys/file/upload/download/',
            uploadMethod: 'service/sys/file/upload/upload/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-webupload/',
            prodID: 'shencai-bssp',
            query: 'service/sys/file/upload/query',
            remove: 'service/sys/file/upload/remove',
            appKey: 'accessKey',
        };
        appSettings.yj = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-yjpt-web/',
        };
        appSettings.onemap = {
            webSiteRootUrl: 'http://10.32.203.130:8181/onemap/',
        };
        appSettings.qd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-qd-web/',
        };
        appSettings.yyyd = {
            serviceSiteRootUrl: 'htttp://10.32.202.193:10035/spsarchive-webapp/',
            webSiteRootUrl: 'htttp://10.32.202.193:10035/spsarchive-webapp/',
        };
        appSettings.zxxd = {
            webSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/zxxd/',
        };
        appSettings.alarm = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-alarm-web/',
        };
        appSettings.etl = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/mlsc-dataoper/',
        };
        appSettings.mobile = {
            webSiteRootUrl: 'http://10.32.203.130:8181/mobile/',
        };
        appSettings.ptl = {
            viewRunnerUrl: '213123',
            ssoPtlLoginUrl: 'http://10.32.203.130:8181/ptl',
            webSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
            ssoServerLoginUrl: 'http://10.32.203.130:8181/shencai-sso/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/ptl/',
        };
        appSettings.jeecg = {
            webSiteRootUrl: 'http://10.32.203.130:8181/jeecg/',
        };
        appSettings.dbm = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-dbcenter/',
        };
        appSettings.ghsjk = {
            websiteRootUrl: 'http://10.32.200.58:18847/shencai-ghsjk-web/',
        };
        appSettings.bigdataplatform = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bigdataplatform-web/',
        };
        appSettings.esa = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/shencai-esa/',
        };
        appSettings.yyydSp = {
            webSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
            serviceSiteRootUrl: 'http://10.32.202.193:10035/cswisdompark/',
        };
        appSettings.cse = {
            webSiteRootUrl: 'http://10.32.203.130:8181/cse/',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/cse/',
        };
        appSettings.sps = {
            cseSearchPage: '5d794e98019544d9bf32a4100b756503',
            indMap: '{"dzhyModelTable":"专用化学品行业,中药行业,乳制品行业,人造板行业,制剂行业,制鞋行业,化学纤维制造行业,医疗机构行业,印刷行业,危险废物焚烧行业,塑料行业,家具行业,屠宰行业,工业固体废物和危险废物治理行业,工业炉窑行业,废弃资源加工行业,方便食品行业,无机化学行业,日用品肥皂香料行业,服装制造行业,橡胶行业,水产品行业,水处理行业,汽车行业,油墨行业,油气仓储行业,淀粉行业,煤炭加工行业,环境卫生管理行业,生物制剂行业,电子行业,电池行业,石化行业,石墨碳素行业,码头行业,稀土及钨钼冶炼行业,羽毛绒行业,聚氯乙烯行业,表面处理行业,调味品行业,酒的制造行业,铁合金冶炼行业,铁路船舶行业,铸造行业,锅炉行业,陶瓷砖瓦行业,食品及饲料添加剂制造行业,饮料制造行业,饲料加工和植物油加工行业","zghyModelTable":"制革行业,有色金属行业,氮肥行业,印染行业,服装制造行业","zzhyModelTable":"造纸行业,火电行业,石化行业,平板玻璃行业,制糖行业,其他行业","ljhyModelTable":"炼焦行业","ddhyModelTable":"电镀行业","zyhyModelTable":"制药行业,农药行业","snhyModelTable":"水泥行业","gthyModelTable":"钢铁行业"}',
            wasteTranbill: 'ef34a4ffbc424ebaade4e634d1a537b7',
            genAppSettingJs: 'true',
            enterpriseArchives: 'e55b14ace41745328c1f4bd64a8d9c23',
            punishCaseInfo: '7a87e58b007745108ee2cead3c28610b',
            petitionComplaint: '4e925988b4b945e3bae20dcd3c6ecd49',
            supervisedMonitoring: '962cc1e68e0d40de866b7383cd282584',
            indFuelMap: '{"zzhyModelTable":"造纸行业,火电行业,电镀行业,炼焦行业,制革行业,制药行业,石化行业,水泥行业,平板玻璃行业,服装制造行业,制糖行业,有色金属行业,制药行业,其他行业","nyhyModelTable":"农药行业","gthyModelTable":"钢铁行业","dfhyModelTable":"氮肥行业","yrhyModelTable":"印染行业,电镀行业","zghyModelTable":"制革行业,石化行业"}',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            profile: 'haimen',
            emergencyDrill: '825f8662e83f46418d36e50c87509138',
            lawEnforcement: 'af41adfc295c4e7f9958fe3234c579a3',
            webSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp/',
            enterprise: '16b60d9c0b184cd4a0c6f765b43016a2',
            projectBasInfo: '0e8b761f32db41b88cc400aee6e6b38e',
            enterpriseLicense: '06a4b24312ce4673bc588a7e2b31674a',
            cantonName: '江苏省',
            training: '36cf082459f44f75a8c44ab6277d15ad',
            creditEval: 'ce0d5714a4e64622a7f397425d4b0d67',
            cantonCode: '320000',
            discontinuationInfo: '554b81efe33b417084ddbf87ed0faec7',
            serviceSiteRootUrl: 'http://10.32.203.130:8181/spsarchive-webapp-zf/',
            emergencyPlan: '7fa9f606c99142fb825e3562e120b6a6',
        };
        appSettings.coms = {
            serviceSiteRootUrl: 'http://10.32.203.130:8181/coms/',
            webSiteRootUrl: 'http://10.32.203.130:8181/coms/',
        };
        appSettings.bsp = {
            webSiteRootUrl: 'http://10.32.203.130:8181/shencai-bsp-web/',
        };

    };


    if ("undefined" != typeof module && "undefined" != typeof module.exports) {
        module.exports = appSettings;
    };

})(this);