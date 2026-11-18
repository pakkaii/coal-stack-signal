var isen = $("#hd_sys_isen").val();

$(function () {
    $('.timer').each(count); //banner数字动画
    var id = $('.table-container .active').attr("vv");
    AIquestion(id, 1);
    getcountry();
    ser(1, 15);

    $("#id_tab li").click(function () {

        $(".tab-big li").removeClass("active");
        $(".tab-small li").removeClass("active");
        $(this).addClass("active");
        getcountry();
        clearcondition();

        AIquestion($(this).attr("vv"),0);
        ser(1, 15);
    });

    var GET = urlGet(); //获取URL的Get参数
    var index = decodeURI(GET['index']); //取得id的值

    setTimeout(function () {
        if (index != undefined && index != '' && index != null && index != 'undefined') {

            $('#id_tab  li[vv=' + index + ']').click();
        }

    }, 1000);


    var item = $("#id_content");
    item.on('click', 'tbody .css_tr_huanping', function (event) {
        var companyId = $(this).attr("id_a");
        var type = $(this).attr("type_a");
        window.open("RegulatoryRecord.aspx?companyId=" + companyId + "&type=" + type);
    })
    item.on('click', '.css_cy', function (event) {
        event.stopPropagation();
        var projectid = $(this).attr("data_id");
        locationUrl_HuanPing_Canyu(projectid);
    })
})

function getcountry() {

    var id = $('.table-container .active').attr("vv");
    $.post('../data_ashx/GetAirData.ashx?xx=getcountry_v1', { headers: { 'Cookie': document.cookie }, cmd: 'getcountry_v1', keycode: $("#keycode").val(), typeid: id }, function (data) {
        var jsonData = eval('(' + data + ')');
        $("#country_").html(unescape(jsonData.content));
    });

}

function clearcondition() {





    $("#country_").val("0");
    $("#province_").val("0");
    $("#city_").val("0");
    if (isen == 0) {
        $("#city_").html("<option value=\"0\">城市</option>");
    }
    else {
        $("#city_").html("<option value=\"0\">City</option>");
    }
    $("#industry_").val("-1");


    $("#start_year_feedback").val("-1");
    $("#start_month_feedback").val("-1");
    $("#end_year_feedback").val("-1");
    $("#end_month_feedback").val("-1");



    $("#start_year_paifang").val("-1");
    $("#end_year_paifang").val("-1");


    $('input[name=feedback]').each(function () { //遍历所有的checkbox
        this.checked = true; //将选中状态改为true
    });
    $('input[name=shigu]').each(function () { //遍历所有的checkbox
        this.checked = true; //将选中状态改为true
    });
    $("input:radio[name=datatype][value='all-group']").prop("checked", "checked");

}

function topser() {

    $(".tab-big li").removeClass("active");
    $(".tab-small li").removeClass("active");
    $(".tab-big li").eq(0).addClass("active");

    clearcondition();

    ser(1, 15);
    serCount();
}
function AIquestion(bannerid,ischushihua) {
    var Aiquestionid = 0;
    if (bannerid==1) {
        Aiquestionid=182
    } else if (bannerid == 2) {
        Aiquestionid = 183//限期整改
    }
    else if (bannerid == 3) {
        Aiquestionid = 196//事故/事件
    }
    else if (bannerid == 4) {
        Aiquestionid = 185//企业反馈
    }
    else if (bannerid == 5) {
        Aiquestionid = 187//重点监管
    }
    else if (bannerid == 6) {
        Aiquestionid = 188//监督性监测
    }
    else if (bannerid == 7) {
        Aiquestionid = 189//政府绩效分级
    }
    else if (bannerid == 8) {
        Aiquestionid = 190//正面清单
    }
    else if (bannerid == 9) {
        Aiquestionid = 191//限停产豁免
    }
    else if (bannerid == 10) {
        Aiquestionid = 192//清洁生产审核
    }
    else if (bannerid == 11) {
        Aiquestionid = 193//突发事件风险
    }
    else if (bannerid == 12) {
        Aiquestionid = 194//双随机
    }
    else if (bannerid == 13) {
        Aiquestionid = 195//限停产
    }
    else if (bannerid == 14) {
        Aiquestionid = 201//绿色制造
    }
    else if (bannerid == 15) {
        Aiquestionid = 197//安全监管
    }
    else if (bannerid == 16) {
        Aiquestionid = 202//环保督察

    }
    else if (bannerid == 17) {
        // Aiquestionid = 182//企业执法

    }
    else if (bannerid == 18) {
        Aiquestionid = 203//重点用能

    }
    else if (bannerid == 19) {
        Aiquestionid = 204//重点用水

    }
    else if (bannerid == 20) {
        Aiquestionid = 205//能/水效领跑企业

    }
    else if (bannerid == 21) {
        Aiquestionid = 184//自行监测

    }
    else if (bannerid == 22) {
        Aiquestionid = 186//排放数据

    }
    else if (bannerid == 24) {
        Aiquestionid = 198//环评

    }
    else if (bannerid == 26) {
        Aiquestionid = 199//政府信用等级

    }
    else if (bannerid == 27) {
        Aiquestionid = 200//环境信息披露年报

    }
    else if (bannerid == 28) {
        Aiquestionid = 206//节能环保节水认证

    }
    if (Aiquestionid > 0) {
        if (ischushihua == 1) {
            getquestions_withopen_chushihua(Aiquestionid);
        }
        else {
            getquestions(Aiquestionid);
        }
    }
}
function ser(pageIndex, pageSize) {
    var id = $('.table-container .active').attr("vv");
    // AIquestion(id);
    $("#id_condition_xx ul li").hide();
    $("#id_condition_xx ul li").each(function () {
        var thisvv = $(this).attr("id_c_show");
        if (thisvv == 0 || thisvv == id) {
            $(this).show();
        }
    })

 

    var keyword = $("#txtkey").val();

    if (keyword == "") {
        $(".table-container").find("em").remove();
    }
    var countryId = $('#country_').val();
    var provinceId = $('#province_').val();
    var cityId = $('#city_').val();
    var professionId = $('#industry_').val();
    var pageSize = 15;
    $('#spanrecordcount').html("");
    $('#hspanrecordcount').html("");
    $('#id_content').html((isen == 0 ? "加载中..." : "Loading..."));
    $('div.pagers').html("");

    if (id == 1) {

      
        //所有企业表必须特殊处理
        $.post('../data_ashx/GetAirData.ashx?xx=getRecords', { headers: { 'Cookie': document.cookie }, cmd: 'getRecords', keycode: $("#keycode").val(), pageSize: pageSize, pageIndex: pageIndex, countryId: countryId, provinceId: provinceId, cityId: cityId, professionId: professionId, indusName: keyword, index: id }, function (data) {
            var jsonData = eval('(' + data + ')');
            var headstr = "<thead>< tr ><th>编号</th><th width=\"35%\" class=\"text-left\">企业名称</th><th>所在地</th><th>监管记录年份</th><th>环境监管记录</th></tr ></thead ><tbody>";
            if (isen == 1) {
                headstr = "<thead>< tr ><th>Number</th><th width=\"35%\" class=\"text-left\">	Enterprise Name</th><th>Location</th><th>Year of Most Recent Record</th><th>Number of Records</th></tr ></thead ><tbody>";
            }
            var afterstr = "</tbody>";

            if (jsonData.isSuccess == '200') {
                window.location.href = window.location.href;
            }
            else if (jsonData.isSuccess == '201') {

                show111();
            }
            else if (jsonData.isSuccess == '202') {

                alert(jsonData.msg);
            }
            else if (jsonData.isSuccess == '203') {

                window.location.href = '/yuyincheck.aspx?msg=' + jsonData.msg;
            }
            else if (jsonData.isSuccess == '-1000') {
                alert(jsonData.msg);
                SubmitCheckCode(isshowcount);
            }

            else if (jsonData.isSuccess == '1') {


                if (jsonData.recordCount == '0') {

                    if (jsonData.hrecordCount != '0') {
                        if (isen == 0) {
                            $("#industry_id").html("共" + jsonData.hrecordCount + "家企业");
                        }
                        else {
                            $("#industry_id").html("" + jsonData.hrecordCount + " enterprises");
                        }
                    }
                    else {
                        $("#industry_id").html("");
                    }

                }
                else {
                    if (isen == 0) {
                        $("#industry_id").html("共" + jsonData.recordCount + "家企业，其中" + jsonData.hrecordCount + "家有环境监管记录");
                    }
                    else {
                        $("#industry_id").html("" + jsonData.recordCount + " enterprises, of which " + jsonData.hrecordCount + " have environmental supervision records");
                    }
                }

                if (keyword != "") {



                    $(".css_tj_0").append("<em>" + jsonData.hrecordCount + "</em>");

                }


                $('#id_content').html(headstr + unescape(jsonData.content)) + afterstr; //.parent('.uitab-item').addClass('current'); //添加总数及列表
                $('div.pagers').html(jsonData.pager); //添加页码  全改了
            } else if (jsonData.isSuccess == '2') {
                $('#industry_id').html('');

                $('#id_content').html(headstr + '<tr><td colspan="5">' + (isen == 0 ? "code error" : "验证码错误") + '</td></tr>' + afterstr);
                $('div.pagers').html('');

                SubmitCheckCode(isshowcount);
            } else {
                $('#industry_id').html('');

                $('#id_content').html(headstr + '<tr><td colspan="5">' + jsonData.Msg + '</td></tr>' + afterstr);
                $('div.pagers').html('');
            }


        });
    }
    else {

        var startYear = 0;
        var endYear = 0;
        var startMonth = 0;
        var endMonth = 0;
        var type = 0;

        if (id == 4) {
            //反馈
            startYear = $('#start_year_feedback').val();
            endYear = $('#end_year_feedback').val();
            startMonth = $('#start_month_feedback').val();
            endMonth = $('#end_month_feedback').val();

            if ($('.list input[name=feedback][data-role=all]').is(':checked')) {
                type = 0;
            } else {
                $('.list input[name=feedback]').each(function () {
                    if ($(this).is(':checked')) {
                        type += parseInt($(this).val());
                    }
                });
                if (type == '') {
                    type = 0;
                }
            }
        }
        if (id == 22) {
            //排放数据
            startYear = $("#start_year_paifang").val();
            endYear = $("#end_year_paifang").val();
            type = $('input[name=datatype]:checked').val();

        }
        if (id == 3) {
            //事故

            type = $('input[name=shigu]:checked').val();

        }

        $.post('../data_ashx/GetAirData.ashx?xx=GetCommonTab', {
            headers: { 'Cookie': document.cookie }, cmd: 'GetCommonTab', keycode: $("#keycode").val(), pageSize: pageSize, pageIndex: pageIndex, countryId: countryId, provinceId: provinceId, cityId: cityId, professionId: professionId, TypeId: id,
            indusName: keyword, startYear: startYear, endYear: endYear, startMonth: startMonth, endMonth: endMonth, type: type
        }, function (data) {
            var jsonData = eval('(' + data + ')');

            var headstr = "";
            var afterstr = "";

            if (jsonData.isSuccess == '200') {
                window.location.href = window.location.href;
            }
            else if (jsonData.isSuccess == '201') {

                show111();
            }
            else if (jsonData.isSuccess == '202') {

                alert(jsonData.msg);
            }
            else if (jsonData.isSuccess == '203') {

                window.location.href = '/yuyincheck.aspx?msg=' + jsonData.msg;
            }
            else if (jsonData.isSuccess == '-1000') {
                alert(jsonData.msg);
                SubmitCheckCode(isshowcount);
            }

            else if (jsonData.isSuccess == '1') {

                if (isen == 0) {
                    $("#industry_id").html("共<span id=\"spanrecordcount\">" + jsonData.recordCount + "</span>家企业");
                }
                else {
                    $("#industry_id").html("" + jsonData.recordCount + " enterprises");
                }



                $('#id_content').html(headstr + unescape(jsonData.content)) + afterstr; //.parent('.uitab-item').addClass('current'); //添加总数及列表
                $('div.pagers').html(jsonData.pager); //添加页码  全改了
            } else if (jsonData.isSuccess == '2') {
                $('#industry_id').html('');
                $('#id_content').html(headstr + '<tr><td colspan="5">' + (isen == 0 ? "code error" : "验证码错误") + '</td></tr>' + afterstr);
                $('div.pagers').html('');

                SubmitCheckCode(isshowcount);
            } else {
                $('#industry_id').html('');
                $('#id_content').html(headstr + '<tr><td colspan="5">' + jsonData.Msg + '</td></tr>' + afterstr);
                $('div.pagers').html('');
            }

        });
    }

}

function serCount() {

    var indusName = $('#txtkey').val();
    $(".table-container").find("em").remove();
    if (indusName != "") {
        $.post('../data_ashx/GetAirData.ashx?xx=getindustrycount_new', { headers: { 'Cookie': document.cookie }, cmd: 'getindustrycount_new', keycode: $("#keycode").val(), indusName: indusName }, function (data) {
            var jsonData = eval('(' + data + ')');
            if (jsonData.S == '200') {
                window.location.href = window.location.href;
            }
            else if (jsonData.S == '1') {
                for (var i = 0; i < jsonData.L.length; i++) {
                    $(".css_tj_" + jsonData.L[i]["Id"]).append("<em>" + jsonData.L[i]["VV"] + "</em>");
                }
            }
        });
    }
    else {
        $('#uitab_wrap .uitab-header  em').remove();
    }
}

//通用详情
function locationUrl_Records(companyId, type, showtype) {
    window.open("RegulatoryRecord.aspx?companyId=" + companyId + "&type=" + type);
}


function locationUrl_Records_World(companyId, type, showtype) {
    window.open("/MapMining/IndustryDetail.aspx?industryid=" + companyId + "&type=" + type);
}

//自行监测的详情
function locationUrl_zixingjiance(companyId, companyIdCJ) {
    var hd_type = $('#hd_type').val();
    window.open('regulatoryrecord.aspx?companyId=' + companyId + '&companyIdCJ=' + companyIdCJ + '&type=21');
}

//自行监测的详情
function locationUrl_jianduxingjiance(companyId, companyIdCJ) {

    window.open('regulatoryrecord.aspx?companyId=' + companyId + '&companyIdCJ=' + companyIdCJ + '&type=6');
}

// 条件筛选
function openSearchList(that) {
    var searchList = $(that).parents(".box-SFC").find(".type-SFC");
    var type = $(that).attr("data-type");

    if (type == 0) {
        $(that).attr("data-type", 1).find(".arrow").addClass("arrowRotate");
        searchList.show();
    } else {
        $(that).attr("data-type", 0).find(".arrow").removeClass("arrowRotate");
        searchList.hide();
    }
}


//打开环评参与页面
function locationUrl_HuanPing_Canyu(projectid) {
    var keycode = $("#keycode").val();
    //window.open("http://www.jb51.net");
    $.post('/data_ashx/GetAirData.ashx?xx=gethuanping_canyu&keycode=' + keycode, { headers: { 'Cookie': document.cookie }, cmd: 'gethuanping_canyu', keycode: $("#keycode").val(), projectid: projectid }, function (data) {

        var jsonData = eval('(' + data + ')');
        if (jsonData.isSuccess == '1') {
            //unescape()
            window.open(jsonData.content);
        }
    });
}
