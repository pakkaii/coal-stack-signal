/**
 * 
 */
$(function () {
    if (typeof initializePublishList === 'function') {
        initializePublishList();
    } else {
        getData({});
    }
    $(".paging_l .1").click(function () {
        if (currentPage != 1) {
            currentPage = 1;
            search();
        }
    })
    $(".paging_l .2").click(function () {
        if (currentPage != 1) {
            currentPage--;
            search();
        }
    })
    $(".paging_l .3").keydown(function (e) {
        if (e.keyCode == 13) {
            if ($(this).val() >= 1 && $(this).val() <= maxPage) {
                currentPage = $(this).val();
            } else if ($(this).val() < 1) {
                currentPage = 1;
            } else if ($(this).val() > maxPage) {
                currentPage = maxPage;
            }
            search();
        }
    })

    $(".paging_l .4").click(function () {
        if (currentPage < maxPage) {
            currentPage++;
            search();
        }
    })
    $(".paging_l .5").click(function () {
        if (currentPage < maxPage) {
            currentPage = maxPage;
            search();
        }
    })
    $(".paging_l .6").click(function () {
        search();
    })

})
var currentPage = 1;
var startTime, endTime;
var maxPage;
var lock = false;
function getData(obj) {
    if (lock) {
        return;
    }
    lock = true;
    $("#mask").css({
        "width" : $(".xx_box").width() + 50,
        "position" : "absolute",
        "height" : $(".xx_box").height(),
        "top" : 0,
        "text-align" : "center",
        "background" : "rgba(208, 208, 208, 0.26)",
        "z-index" : 5000,
        "display" : 'block'
    })
    obj.page = currentPage;
    obj.rows = 30;
    startTime = new Date();
    /*
     * var JBXX_SHI,JBXX_XIAN,QYMC; JBXX_SHI=$("#JBXX_SHI").val();
     * JBXX_XIAN=$("#JBXX_XIAN").val(); QYMC=$("#QYMC").val();
     */
    var ajaxObj = {
        async : false,
        cache : false,
        type : 'POST',
        url : url+'&csrfToken='+$('#csrfToken').val(),
        data : obj,// {page:currentPage,rows:30,/*SHI:JBXX_SHI,XIAN:JBXX_XIAN,QYMC:QYMC*/},
        dataType : "json",
        success : function (data) {
            if (!data || !Array.isArray(data.rows) || typeof data.total === 'undefined') {
                if (typeof loadSuccess === 'function' && data && data.result === false) {
                    loadSuccess(data);
                } else {
                    showPublishListError('查询未返回有效数据，请刷新页面后重试。');
                }
                return;
            }
            if (typeof (loadSuccess)!='undefined'){
                loadSuccess(data)
            } else{
                listData(data);
            }

            endTime = new Date();
            $("#useTime").html((endTime - startTime) / 1000);
            $(".paging_l .3").val(currentPage);
            $("#mask").hide();
        },
        error : function (xhr) {
            showPublishListError('查询失败（HTTP ' + xhr.status + '），请稍后点击查询重试。');
        },
        complete : function () {
            lock = false;
            $("#mask").hide();
        }
    }
    $.ajax(ajaxObj);
}
function showPublishListError(message) {
    // 请求失败与“暂无数据”分别展示，保留查询按钮供用户重试。
    $("#dataTable").html('<tr><td colspan="' + (tableConfig.length + 1) + '">' + message + '</td></tr>');
    $("#total").html('-');
    $("#start").html('-');
    $("#end").html('-');
    $("#totalPage").html('查询失败');
}
function listData(data) {
    var html = [];
    html.push('<tr><th   style="text-align: center;width:80px;">序号</th>');
    for (i in tableConfig) {
        var config = tableConfig[i];
        if (typeof(config)!='function') {
            html.push('<th  style="text-align: center;width:'+ config.width +'px !important;">' + config.title + '</th>');
        }
    }
    html.push('</tr>');

    $("#total").html(data.total);
    maxPage = Math.ceil(data.total / 30);
    $("#totalPage").html('共' + Math.ceil(data.total / 30) + '页');
    if (data.total == 0) {
        $("#start").html('-');
        $("#end").html('-');
    }
    var rows = data.rows;
     
    for (i in rows) {
        var row = rows[i];
        if(typeof(row)!='function'){
            var tempRowNumber=parseInt((currentPage-1)*30+(parseInt(i)+1));
            if (i == 0) {
                $("#start").html(tempRowNumber);
            } else {
                $("#end").html(tempRowNumber);
            }
            if (i % 2 == 0) {
                html.push('<tr><td style="text-align: center;">');
            } else {
                html.push('<tr class="cur"><td style="text-align: center;">');
            }

            html.push(tempRowNumber);
            html.push('</td> ');

            for (j in tableConfig) {
                var config = tableConfig[j];
                
                
                if (typeof(config)!='function') {
                    if (config.formatter) {
                        html.push('<td style="text-align:' + config.align + '">' + config.formatter(row[config.field], row, i) + '</td>');
                    } else {
                        html.push('<td style="text-align:' + config.align + '">' + (row[config.field]?row[config.field]:'' )+ '</td>');
                    }
                }
            }
            html.push('</tr>');
        }
        
    }
    if (data.total == 0) {
        html.push('<td colspan="' + (tableConfig.length + 1) + '">暂无数据</td>');
    }
    $("#dataTable").html(html.join(''));
    lock = false;
}

// 仅由公开端自动、手工监测页签调用，其他列表维持原查询和分页行为。
function initializePublishMonitoringSearch() {
    $("#btn_search").click(function () {
        search(true);
    });
    $(".paging_l .3").keydown(function (event) {
        if (event.keyCode == 13) {
            // 跳页回车已由分页处理，避免继续触发全局回车查询并重置到第一页。
            event.stopPropagation();
        }
    });
}

function search(resetPage) {
    var validinputs = $('#toolbar').find('[datatype]:visible');
    var flag = true;
    for (var i = 0; i < validinputs.length; i++) {
        if (validInput($(validinputs[i])) && flag) {
            flag = true;
        } else {
            flag = false;
        }
    }
    if (flag) {
        if (resetPage === true) {
            currentPage = 1;
        }
        // 方案、年度报告等纯列表页面未引入查询工具，也没有查询栏。
        getData($('#toolbar').length === 0 ? {} : $Upenv.getQueryParm('toolbar'));
    }
}
$(function () {
    $(".form-date").datetimepicker({
        language : "zh-CN",
        weekStart : 1,
        todayBtn : 1,
        autoclose : 1,
        todayHighlight : 1,
        startView : 2,
        minView : 2,
        forceParse : 0,
        format : "yyyy-mm-dd"
    });
    $(document).keydown(function (event) {
        if (event.keyCode == 13) { // 绑定回车
            $("#btn_search").click();
        }
    });
})
