//对于使用jquery ajax统一添加头信息
$(document).ajaxSend(function(event, jqxhr, settings) {
    jqxhr.setRequestHeader('csrfTokenHeader', csrfToken)
})

function btn_search() {// 搜索按钮方法
    try {

        $('#list').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
        $('#list1').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
        $('#list2').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
        $('#list3').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
        $('#list4').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
        $('#list5').iDatagrid('reload', $Upenv.getQueryParm('toolbar'));
    } catch (e) {

    }
}

$Upenv = {};

var currentDialog = {};
$(function () {
    try {
        $('[data-toggle="tooltip"]').tooltip();
        if ($(".toolbar").find('.right').length == 0 || $(".toolbar").find('.right').html().trim().length == 0) {
            $(".toolbar").find('.left').width('100%');
        }

        if (window.frameElement != null && window.frameElement.id.lastIndexOf('alertdialog') > 0) {
            currentDialog.id = window.frameElement.id;
            currentDialog.Parent = top.getParentDialog(currentDialog.id);
            currentDialog.getDialogSize = function () {
                return top.getDialogSize(currentDialog.id);
            }
        } else {
            currentDialog.getDialogSize = function () {
                return {
                    width: $("body").width(),
                    height: $("body").height() + 26
                };
            }
        }
        $Upenv.initTimeControls();
        $Upenv.bindTimeControls();
    } catch (e) {

    }

    $('.helpandquestion').each(function () {
        var name=$(this).attr('name')
        var obj=this;
        if(name!=''){


            $Upenv.doAjax({
                type: 'POST',
                url: 'helpDocController.do?detail',
                data:{
                    name:name
                },
                dataType: "json",
                success: function (data) {
                    if (data.content1!=''){
                        $(obj).append('<div class="help" onclick="$Upenv.showHelp(\'1\',\''+data.id+'\',\'常见问题\')"><span>常见</span><span>问题</span></div>')
                    }
                    if (data.content2!=''){
                        $(obj).append('<div class="opera" onclick="$Upenv.showHelp(\'2\',\''+data.id+'\',\'操作流程\')"><span>操作</span><span>流程</span></div>')
                    }
                    console.log(data)
                }
            })
        }
    })

});
$Upenv.showHelp=function(type,id,title){
    $Upenv.openDialog({
        title: title,
        iframe: 'helpDocController.do?detailPage&type='+type+'&id='+id,
        width: 1000,
        height: 720,
        position: 'center',
        moveable: true
    });
}

$Upenv.getQueryParm = function (id) {
    var inputs = $('#' + id).find('input');
    var selects = $('#' + id).find('select');
    var parms = {};
    for (var i = 0; i < inputs.length; i++) {
        var id = inputs[i].id;
        if(id){
            if ($("#" + id).attr('type') == 'checkbox' || $("#" + id).attr('type') == 'radio') {
                if ($("#" + id).attr('checked') == 'checked') {
                    if (parms[id]) {
                        parms[id] += ',' + $(inputs[i]).val();
                    } else {
                        parms[id] = $(inputs[i]).val();
                    }

                }
            } else {
                if (parms[id]) {
                    parms[id] += ',' + $(inputs[i]).val();
                } else {
                    parms[id] = $(inputs[i]).val();
                }
            }
        }
    }
    for (var i = 0; i < selects.length; i++) {
        var id = selects[i].id;
        if(id){
            if (parms[name]) {
                parms[id] += ',' + $(selects[i]).val();
            } else {
                parms[id] = $(selects[i]).val();
            }
        }
    }
    return parms;
}
$Upenv.getQueryParmStr = function (id) {
    var parms = $Upenv.getQueryParm(id);
    var str = '';
    for (var Key in parms) {
        str += '&' + Key + '=' + parms[Key];
    }
    return encodeURI(str);
}
$Upenv.getQueryParmArr = function () {
    var inputs = $('.toolbar .left').find('input');
    var selects = $('.toolbar .left').find('select');
    var parms = {};
    for (var i = 0; i < inputs.length; i++) {
        var id = inputs[i].id;
        if(id){
            if ($("#" + id).attr('type') == 'checkbox' || $("#" + id).attr('type') == 'radio') {
                if ($("#" + id).attr('checked') == 'checked') {
                    //假如查询条件为空， 则不传至后台
                    if ($('#' + id).val() != '') {
                        parms[id] = $('#' + id).val();
                    }
                }
            } else {
                if ($('#' + id).val() != '') {
                    parms[id] = $('#' + id).val();
                }

            }
        }
    }
    for (var i = 0; i < selects.length; i++) {
        var id = selects[i].id;
        if(id){
            if ($('#' + id).val() != '') {
                parms[id] = $('#' + id).val();
            }
        }
    }
    return parms;
}
var Options1226;
$Upenv.myConfirm = function (options) {
    //url :请求路径
    //onSuccess  成功后执行的回调函数
    //width   宽度
    //hieght  高度
    //title   标题
    //content 内容
    if (typeof (options.width) == "undefined") {
        options.width = 400;
    }
    if (typeof (options.height) == "undefined") {
        options.height = 200;
    }
    if (typeof (options.title) == "undefined") {
        options.title = '删除确认';
    }
    if (typeof (options.content) == "undefined") {
        options.content = '您确定要删除该记录吗？';
    }
    Options1226 = options;
    (new $.zui.ModalTrigger(
        {
            name: 'dialogDelete',
            width: options.width,
            height: options.height,
            title: options.title,
            custom: '<div class="modal-body" style="margin-top:7px;">'
                + '<p>' + options.content + '</p>'
                + '</div>'
                + '<div class="modal-footer">'
                + '<button type="button" onclick="$Upenv.doOpt1226()" class="btn btn-primary btn-mini">确定</button>'
                + '<button type="button" id="deletecancel" class="btn btn-default btn-mini" data-dismiss="modal">取消</button>'
                + '</div>',
            backdrop: false,
            moveable: false,
            hidden: function () {
                $('#dialogDelete').remove();
            }
        })).show();
}
$Upenv.doOpt1226 = function () {
    var options = Options1226;
    if (typeof (Options1226.url) == "undefined") {
        options.onSuccess();
        $('#deletecancel').click();
    } else {
        var ajaxObj = {
            async: false,
            cache: false,
            type: 'POST',
            url: options.url+'&csrfToken='+$('#csrfToken').val(),
            dataType: "json",
            error: function (data) {
                if (data.responseJSON.statusCode == 300) {
                    new $.zui.Messager(data.responseJSON.title + '：' + data.responseJSON.message, {
                        type: 'danger' // 定义颜色主题
                    }).show();
                }
            },
            success: function (data) {
                $('#deletecancel').click();
                if (typeof (options.onSuccess) != "undefined") {
                    options.onSuccess(data);
                }
                if (data.statusCode == 200) {
                    new $.zui.Messager('提示消息：' + data.message, {
                        time : options.time,
                        type: 'success' // 定义颜色主题
                    }).show();
                } else {
                    new $.zui.Messager('提示消息：' + data.message, {
                        time : options.time,
                        type: 'danger' // 定义颜色主题
                    }).show();
                }

            }
        }
        $.ajax(ajaxObj);
    }

}

$Upenv.propId = '';
$Upenv.closemyProgress = function () {
    $('#progress' + $Upenv.propId).remove();
    $('#backdrop' + $Upenv.propId).remove();
}
$Upenv.myProgress = function (text) {
    var label = text;
    if (typeof (label) == 'undefined') {
        label = '';
    }
    var width = 300;
    var height = 20;
    var top = ($('body').height() * 0.8 - height) / 2;
    var left = ($('body').width() - width) / 2;
    var date = new Date();
    var id = date.getTime();
    $Upenv.propId = id;
    var backdrop = '<div id="backdrop' + $Upenv.propId + '" style="position: absolute;top: 0px; left: 0px;width: 100%;height: 100%;    opacity: 0.4; background: #fff;"></div>';
    var progress = '<div id="progress' + $Upenv.propId + '" class="progress progress-striped active" style=" position: absolute;top: ' + top + 'px;left: ' + left + 'px;width: ' + width + 'px;">';
    progress += '<div id="text' + $Upenv.propId + '" style="position:fixed;width:' + width + 'px;text-align:center;">' + label + '</div><div class="progress-bar" role="progressbar" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100" style="width: 100%;">';
    progress += '</div></div>';
    $('body').append(backdrop).append(progress);
}
$Upenv.saveFlag = true;
$Upenv.saveAndClose = function (options) {
    if ($Upenv.saveFlag) {
        $Upenv.saveFlag = false;
    } else {
        $Upenv.saveFlag = true;
        return;
    }
    $Upenv.openProgress('数据处理中......');
    // beforeValid 验证之前调用
    if (typeof (options.beforeValid) != "undefined" && !options.beforeValid()) {
        $Upenv.closeProgress();
        $Upenv.saveFlag = true;
        return;
    }
    var validinputs = $('#' + options.id).find('[datatype]:visible');
    var flag = true;

    for (var i = 0; i < validinputs.length; i++) {
        if (validInput($(validinputs[i])) && flag) {
            flag = true;
        } else {
            console.log($(validinputs[i]));
            flag = false;
        }
    }
    var hidden_valids = $('#' + options.id).find('.hidden_valid');
    for (var i = 0; i < hidden_valids.length; i++) {
        if (validInput($(hidden_valids[i])) && flag) {
            flag = true;
        } else {
            console.log($(hidden_valids[i]));
            flag = false;
        }
    }
    var validradios = $('#' + options.id).find('[type="radio"]:visible');
    var radioName = '';
    for (var i = 0; i < validradios.length; i++) {
        if (radioName != $(validradios[i]).attr('name') && validInput($(validradios[i])) && flag) {
            radioName = $(validradios[i]).attr('name');
            flag = true;
            break;
        } else {
            radioName = $(validradios[i]).attr('name');
            console.log($(validradios[i]));
            flag = false;
        }
    }
    var validcheckboxs = $('#' + options.id).find('[type="checkbox"]:visible');
    var checkboxName = '';
    for (var i = 0; i < validcheckboxs.length; i++) {
        if (checkboxName != $(validcheckboxs[i]).attr('name') && validInput($(validcheckboxs[i])) && flag) {
            checkboxName = $(validcheckboxs[i]).attr('name');
            flag = true;
            break;
        } else {
            checkboxName = $(validcheckboxs[i]).attr('name');
            console.log($(validcheckboxs[i]));
            flag = false;
        }
    }
    var validselects = $('#' + options.id).find(".required+div").children('select.form-control');
    for (var i = 0; i < validselects.length; i++) {
        if ($(validselects[i]).attr("disabled") == "disabled" || $(validselects[i]).attr("readonly") == "readonly" || $(validselects[i]).css("style") == "none") {
            flag = true;
            continue;
        }
        if (checkSelect($(validselects[i])) && flag) {
            flag = true;
        } else {
            console.log($(validselects[i]));
            flag = false;
        }
    }
    if (!flag) {
        $Upenv.closeProgress();
        $Upenv.saveFlag = true;
        return;
    }

    var data = $('#' + options.id).serializeArray();

    // 放入额外的数据
    if (typeof (options.extendsData) != "undefined") {
        $.each(options.extendsData, function (i, val) {
            data.push({
                name: i,
                value: val
            });
        });
    }
    var msgTime = 3000;
    if (typeof (options.msgTime) != "undefined") {
        msgTime = options.msgTime;
    }
    var url = $('#' + options.id).attr('action');
    if (typeof (options.url) != "undefined") {
        url = options.url;
    }
    var ajaxObj = {
        type: 'POST',
        url: url+'&csrfToken='+$('#csrfToken').val(),
        data: data,
        dataType: "json",
        success: function (data) {
            $Upenv.saveFlag = true;
            $Upenv.closeProgress();
            if (data.statusCode == 200) {
                try {
                    currentDialog.Parent.$("#list").iDatagrid('reload',currentDialog.Parent.$Upenv.getQueryParm('toolbar'));
                } catch (e) {
                    console.log(e)
                }

                var id = data.ID;
                var item = $('#ID');
                if(!!item && typeof(item) != "undefined" && !!id && typeof(id) != "undefined"){
                    $(item).val(id);
                }

                // 如果是关闭
                if (typeof (options.close) != "undefined" && !options.close) {
                    new $.zui.Messager('提示消息：' + data.message, {
                        type: 'success', // 定义颜色主题
                        time: msgTime
                    }).show();
                    if (typeof (options.onSaveSuccess) != "undefined") {
                        // 调用执行成功函数
                        options.onSaveSuccess(data);
                    }
                } else {

                    if (typeof (options.onSaveSuccess) != "undefined") {
                        // 调用执行成功函数
                        options.onSaveSuccess(data);
                    }
                    if (typeof (currentDialog.Parent.ShowMsg) == "function") {
                        currentDialog.Parent.ShowMsg(data.statusCode, data.message);
                    }
                    top.closeAndShow(data.message, window.frameElement.id);
                }
            } else {
                new $.zui.Messager('提示消息：' + data.message, {
                    type: 'danger', // 定义颜色主题
                    time: msgTime
                }).show();
            }

        },
        error: function (data) {
            $Upenv.saveFlag = true;
            $Upenv.closeProgress();
            if (data.responseJSON.statusCode == 300) {
                new $.zui.Messager(data.responseJSON.title + '：' + data.responseJSON.message, {
                    type: 'danger' // 定义颜色主题
                }).show();
            }
        }
    }
    $.ajax(ajaxObj);
}

$Upenv.areaData = [];
$Upenv.ComboBoxArea2 = function (codeSheng, nameSheng, selectShi, selectXian, objectShi, objectXian, notShowFirst, callback) {
    $("#" + codeSheng).val(shengpid);
    $("#" + nameSheng).val(shengName);

    var shiHidden = $("#" + selectShi).css('display')=='none'?true:false;
    var currentdata;
    if ($Upenv.areaData.length > 0) {
        currentdata = $Upenv.areaData;
    } else {
        $.ajax({
            url: "areaController.do?getCombotreeData"+'&csrfToken='+$('#csrfToken').val(),
            data: {},
            async: true,
            dataType: "json",
            type: "post",
            error: function (data) {
                if (data.responseJSON.statusCode == 300) {
                    new $.zui.Messager(data.responseJSON.title + '：' + data.responseJSON.message, {
                        type: 'danger' // 定义颜色主题
                    }).show();
                }
            },
            success: function (data) {
                currentdata = data;
                $Upenv.areaData = currentdata;
                if (shengpid != '110000' && shengpid != '120000') {// 如果不是直辖市
                    var firstOption = "";
                    if (!notShowFirst) {
                        $("#" + selectShi).append(firstOption);
                    }

                    firstOption = "";
                    $("#" + selectXian).append(firstOption);
                    if (data.length == 0) {
                        $("#" + selectShi).removeAttr('datatype');
                    }
                    $.each(data, function (i, row) {
                        var str = row.text;
                        var name = str.split("|");
                        $("#" + selectShi).append('<option value="' + row.id + '">' + name[1] + '</option>');
                    })
                    if (notShowFirst) {
                        changeXian();
                        callback();
                    }
                    $("#" + selectShi).change(function () {
                        changeXian();
                    })

                    function changeXian() {
                        $.each(currentdata, function (i, row) {
                            if (row.id == $("#" + selectShi).val()) {
                                if (row.children.length == 0) {
                                    $("#" + selectXian).removeAttr('datatype');
                                    $("[for='" + selectXian + "']").removeClass('required');
                                }
                                $("#" + selectXian).empty();
                                firstOption = "";


                                $("#" + selectXian).append(firstOption);

                                $.each(row.children, function (j, r) {
                                    $("#" + selectXian).append('<option value="' + r.id + '">' + r.text + '</option>');
                                })
                                if (objectXian) {
                                    $("#" + selectXian).find('option[value="' + objectXian + '"]').attr('selected', 'selected');
                                }
                                $("#" + selectXian).chosen({
                                    no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                                    disable_search_threshold: 10, // 10
                                    // 个以下的选择项则不显
                                    // 示检索框
                                    search_contains: true, // 从任意位置开始检索
                                    drop_direction: 'down',
                                    width: $("#" + selectXian).width() + 'px'
                                });
                                $("#" + selectXian).trigger('chosen:updated');
                            }

                        })
                    }

                    if (objectShi) {
                        $("#" + selectShi).find('option[value="' + objectShi + '"]').attr('selected', 'selected');
                        $("#" + selectShi).trigger("change");
                    }
                    $("#" + selectShi).chosen({
                        no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                        disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                        search_contains: true, // 从任意位置开始检索
                        drop_direction: 'down',
                        width: $("#" + selectShi).width() + 'px'
                    });
                    if (shiHidden) {
                        $("#" + selectShi + '_chosen').remove();
                    }
                } else {

                    var firstOption = "";
                    $("#" + selectShi).append(firstOption);
                    $.each(data, function (i, row) {
                        $("#" + selectShi).append('<option value="' + row.id + '">' + row.text + '</option>');
                    })

                    $("#" + selectXian).remove();
                    $("#" + selectXian).parent().hide();

                    if (objectShi) {
                        $("#" + selectShi).find('option[value="' + objectShi + '"]').attr('selected', 'selected');
                    }
                    $("#" + selectShi).chosen({
                        no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                        disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                        search_contains: true, // 从任意位置开始检索
                        drop_direction: 'down',
                        width: $("#" + selectShi).width() + 'px'
                    });
                }

            }
        });
    }
};
$Upenv.ComboBoxArea = function (codeSheng, nameSheng, selectShi, selectXian, objectShi, objectXian, notShowFirst, callback) {
    $("#" + codeSheng).val(shengpid);
    $("#" + nameSheng).val(shengName);

    var shiHidden = $("#" + selectShi).css('display')=='none'?true:false;
    var currentdata;
    if ($Upenv.areaData.length > 0) {
        currentdata = $Upenv.areaData;
    } else {
        $.ajax({
            url: "areaController.do?getCombotreeData"+'&csrfToken='+$('#csrfToken').val(),
            data: {},
            async: true,
            dataType: "json",
            type: "post",
            error: function (data) {
                if (data.responseJSON.statusCode == 300) {
                    new $.zui.Messager(data.responseJSON.title + '：' + data.responseJSON.message, {
                        type: 'danger' // 定义颜色主题
                    }).show();
                }
            },
            success: function (data) {
                currentdata = data;
                $Upenv.areaData = currentdata;
                if (shengpid != '110000' && shengpid != '120000') {// 如果不是直辖市
                    var firstOption = "<option value=\"\">请选择市</option>";
                    if (!notShowFirst) {
                        $("#" + selectShi).append(firstOption);
                    }

                    firstOption = "<option value=\"\">请选择县</option>";
                    $("#" + selectXian).append(firstOption);
                    if (data.length == 0) {
                        $("#" + selectShi).removeAttr('datatype');
                    }
                    $.each(data, function (i, row) {
                        $("#" + selectShi).append('<option value="' + row.id + '">' + row.attributes.text + '</option>');
                    })
                    if (notShowFirst) {
                        changeXian();
                        callback();
                    }
                    $("#" + selectShi).change(function () {
                        changeXian();
                    })

                    function changeXian() {
                        $.each(currentdata, function (i, row) {
                            if (row.id == $("#" + selectShi).val()) {
                                if (row.children.length == 0) {
                                    $("#" + selectXian).removeAttr('datatype');
                                    $("[for='" + selectXian + "']").removeClass('required');
                                }
                                $("#" + selectXian).empty();
                                firstOption = "<option value=\"\">请选择县</option>";


                                $("#" + selectXian).append(firstOption);

                                $.each(row.children, function (j, r) {
                                    $("#" + selectXian).append('<option value="' + r.id + '">' + r.attributes.text + '</option>');
                                })
                                if (objectXian) {
                                    $("#" + selectXian).find('option[value="' + objectXian + '"]').attr('selected', 'selected');
                                }
                                $("#" + selectXian).chosen({
                                    no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                                    disable_search_threshold: 10, // 10
                                    // 个以下的选择项则不显
                                    // 示检索框
                                    search_contains: true, // 从任意位置开始检索
                                    drop_direction: 'down',
                                    width: $("#" + selectXian).width() + 'px'
                                });
                                $("#" + selectXian).trigger('chosen:updated');
                            }

                        })
                    }

                    if (objectShi) {
                        $("#" + selectShi).find('option[value="' + objectShi + '"]').attr('selected', 'selected');
                        $("#" + selectShi).trigger("change");
                    }
                    $("#" + selectShi).chosen({
                        no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                        disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                        search_contains: true, // 从任意位置开始检索
                        drop_direction: 'down',
                        width: $("#" + selectShi).width() + 'px'
                    });
                    if (shiHidden) {
                        $("#" + selectShi + '_chosen').remove();
                    }
                } else {

                    var firstOption = "<option value=\"\">请选择区</option>";
                    $("#" + selectShi).append(firstOption);
                    $.each(data, function (i, row) {
                        $("#" + selectShi).append('<option value="' + row.id + '">' + row.attributes.text + '</option>');
                    })

                    $("#" + selectXian).remove();
                    $("#" + selectXian).parent().hide();

                    if (objectShi) {
                        $("#" + selectShi).find('option[value="' + objectShi + '"]').attr('selected', 'selected');
                    }
                    $("#" + selectShi).chosen({
                        no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                        disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                        search_contains: true, // 从任意位置开始检索
                        drop_direction: 'down',
                        width: $("#" + selectShi).width() + 'px'
                    });
                }

            }
        });
    }
}
$Upenv.ComboTree = function (obj, options) {

    if (typeof (options.key) == "undefined") {
        console.log('未定义key');
        return;
    }
    var defaultText = options.defaultText;

    var url = encodeURI('dataDicController.do?getDataDic&key=' + options.key);
    var onLoadSuccess = options.onLoadSuccess;

    $(obj).attr('readonly', 'readonly');
    $(obj).after('<input class="hidden_valid" type="hidden" id="hidden_' + $(obj).attr("id") + '" datatype="' + $(obj).attr('datatype') + '" name="' + $(obj).attr('name') + '"/>');

    $(obj).removeAttr('name');
    $(obj).attr('data-tree', 'data-tree');
    $(obj).removeAttr('datatype');
    $Upenv.doAjax({
        type: 'POST',
        url: url,
        dataType: "json",
        success: function (data) {
            var m = [];
            m.push('<div id="dropdown_' + $(obj).attr('id') + '" class="dropdown">');
            m.push('<button  onClick="$Upenv.clearComboTree(\'' + $(obj).attr('id') + '\')" style="padding:5px;position: absolute;right: 1;top: -31px;z-index:500" class="btn combotree_close" type="button">X<span class=""></span></button><button  style="position: absolute;top: -31px;width: 100%;filter: opacity(0);" class="btn combotree_select" type="button" data-toggle="dropdown">请选择<span class="caret"></span></button>');
            m.push(generComboTreeHtml(data).join(''));
            m.push('</div>');
            $(obj).after(m.join(''));
            $("#dropdown_" + $(obj).attr('id')).find('a').click(function () {
                $(obj).val($(this).html());
                $("#hidden_" + $(obj).attr('id')).val($(this).attr('value'));
            });
            $("#dropdown_" + $(obj).attr('id')).css('max-height', '300px');
            if (options.value) {
                $("#dropdown_" + $(obj).attr('id')).find('a[value="' + options.value + '"]').click();
            }
            $(obj).click(function () {
                $(this).next().find('.combotree_select').click();
            });
        },
        error: function (data) {
            console.log(data)
        }
    })
}

function generComboTreeHtml(data) {
    var m = [];
    m.push('<ul class="dropdown-menu">');
    $.each(data, function (i, row) {
        if (row.children && row.children.length > 0) {
            m.push('<li class="dropdown-submenu">');
            m.push('<a href="###" value="' + row.value + '">' + row.text + '</a>');
            m.push(generComboTreeHtml(row.children).join(''));
            m.push('</li>');
        } else {
            m.push('<li><a href="###" value="' + row.value + '">' + row.text + '</a></li>');
        }
    });
    m.push('</ul>');
    return m;
}

$Upenv.clearComboTree = function (id) {
    $("#hidden_" + id).val('');
    $("#" + id).val('');
}
$Upenv.ComboBox = function (obj, options) {
    if (typeof (options.key) == "undefined" && typeof (options.url) == "undefined") {
        console.log('未定义key');
        return;
    }
    var defaultText = options.defaultText;
    if (typeof (options.defaultText) == "undefined") {
        defaultText = '==请选择==';
    }
    var url = encodeURI('dataDicController.do?getDataDic&key=' + options.key + '&defaultText=' + defaultText);
    if (typeof (options.url) != "undefined") {
        url = options.url;
    }
    if (typeof (options.all) != "undefined" && options.all) {
        url += '&all=true';
    }
    var onLoadSuccess = options.onLoadSuccess;
    $Upenv.doAjax({
        type: 'POST',
        url: url,
        dataType: "json",
        success: function (data) {
            $.each(data, function (i, row) {
                var txt = row.text;
                if(txt.indexOf('&')!=-1){
                    txt = '==请选择==';
                }
                $(obj).append('<option value="' + row.value + '">' + txt + '</option>');
            })
            if (typeof (onLoadSuccess) == 'function') {
                onLoadSuccess();
            }
            if (options.value) {
                if (typeof (options.multiple) != "undefined" && options.multiple) {
                    var values = options.value.split(',');
                    $.each(values, function (i, row) {
                        if (row) {
                            $(obj).find('option[value="' + row + '"]').attr('selected', 'selected');
                        }
                    })
                } else {
                    $(obj).find('option[value="' + options.value + '"]').attr('selected', 'selected');
                }

            }
            $(obj).chosen({
                no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                search_contains: true, // 从任意位置开始检索
                drop_direction: 'down',
                width: $(obj).width()
            });
        },
        error: function (data) {
            console.log(data)
        }
    })
}
$Upenv.ComboBox2 = function (obj, options) {
    if (typeof (options.key) == "undefined" && typeof (options.url) == "undefined") {
        console.log('未定义key');
        return;
    }
    var defaultText = options.defaultText;
    if (typeof (options.defaultText) == "undefined") {
        defaultText = '';
    }
    var url = encodeURI('dataDicController.do?getDataDic&key=' + options.key + '&defaultText=' + defaultText);
    if (typeof (options.url) != "undefined") {
        url = options.url;
    }
    if (typeof (options.all) != "undefined" && options.all) {
        url += '&all=true';
    }
    var onLoadSuccess = options.onLoadSuccess;
    $Upenv.doAjax({
        type: 'POST',
        url: url,
        dataType: "json",
        success: function (data) {
            $.each(data, function (i, row) {
                $(obj).append('<option value="' + row.value + '">' + row.text + '</option>');
            })
            if (typeof (onLoadSuccess) == 'function') {
                onLoadSuccess();
            }
            if (options.value) {
                if (typeof (options.multiple) != "undefined" && options.multiple) {
                    var values = options.value.split(',');
                    $.each(values, function (i, row) {
                        if (row) {
                            $(obj).find('option[value="' + row + '"]').attr('selected', 'selected');
                        }
                    })
                } else {
                    $(obj).find('option[value="' + options.value + '"]').attr('selected', 'selected');
                }

            }
            $(obj).chosen({
                no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                search_contains: true, // 从任意位置开始检索
                drop_direction: 'down',
                width: $(obj).width()
            });
        },
        error: function (data) {
            console.log(data)
        }
    })
};
//重新加载ComboBox,确保已经加载过一次了,否则不能调用该方法
$Upenv.ComboBoxReload = function (obj, options) {
    if (typeof (options.key) == "undefined" && typeof (options.url) == "undefined") {
        console.log('未定义key');
        return;
    }
    var defaultText = options.defaultText;
    if (typeof (options.defaultText) == "undefined") {
        defaultText = '';
    }
    var url = encodeURI('dataDicController.do?getDataDic&key=' + options.key + '&defaultText=' + defaultText);
    if (typeof (options.url) != "undefined") {
        url = options.url;
    }
    if (typeof (options.all) != "undefined" && options.all) {
        url += '&all=true';
    }
    var onLoadSuccess = options.onLoadSuccess;
    $Upenv.doAjax({
        type: 'POST',
        url: url,
        dataType: "json",
        success: function (data) {
            $(obj).html("");//清空原有的数据
            $.each(data, function (i, row) {
                $(obj).append('<option value="' + row.value + '">' + row.text + '</option>');
            });
            if (typeof (onLoadSuccess) == 'function') {
                onLoadSuccess();
            }
            if (options.value) {
                if (typeof (options.multiple) != "undefined" && options.multiple) {
                    var values = options.value.split(',');
                    $.each(values, function (i, row) {
                        if (row) {
                            $(obj).find('option[value="' + row + '"]').attr('selected', 'selected');
                        }
                    })
                } else {
                    $(obj).find('option[value="' + options.value + '"]').attr('selected', 'selected');
                }

            }
            $(obj).chosen('destroy');//先销毁原有的
            $(obj).chosen({
                no_results_text: '没有找到', // 当检索时没有找到匹配项时显示的提示文本
                disable_search_threshold: 10, // 10 个以下的选择项则不显 示检索框
                search_contains: true, // 从任意位置开始检索
                drop_direction: 'down',
                width: $(obj).width()
            });
        },
        error: function (data) {
            console.log(data)
        }
    })
};
$Upenv.openDialog = function (options) {
    top.openDialog(options, window.frameElement.id);
};
$Upenv.closeDialog = function () {
    top.closeDialog(window.frameElement.id);
};
$Upenv.onDialogClose = function (dialogObj) {
    if (typeof (dialogObj.onClose) != "undefined") {
        dialogObj.onClose();
    }
}
$Upenv.initTimeControls = function () {
    /*  if ( $(".form-time").length>0) {
          $(".form-time").datetimepicker({
              language : "zh-CN",
              weekStart : 1,
              todayBtn : 1,
              autoclose : 1,
              todayHighlight : 1,
              startView : 'month',
              minView : 'hour',
              forceParse : 0,
              showMeridian : 1,
              format : "yyyy-mm-dd hh:ii"
          });
      }
      if ( $(".form-date").length>0) {
          $(".form-date").datetimepicker({
              language : "zh-CN",
              weekStart : 1,
              todayBtn : 1,
              autoclose : 1,
              todayHighlight : 1,
              startView : 'month',
              minView : 'month',
              forceParse : 0,
              format : "yyyy-mm-dd"
          });
      }*/

    if ($("[datatype='minute']").length > 0) {
        $("[datatype='minute']").datetimepicker({
            language: "zh-CN",
            weekStart: 1,
            todayBtn: 1,
            autoclose: 1,
            todayHighlight: 1,
            startView: 'month',
            minView: 'hour',
            forceParse: 0,
            showMeridian: 1,
            format: "yyyy-mm-dd hh:ii"
        });
    }
    if ($("[datatype='date']").length > 0) {
        $("[datatype='date']").datetimepicker({
            language: "zh-CN",
            weekStart: 1,
            todayBtn: 1,
            autoclose: 1,
            todayHighlight: 1,
            startView: 'month',
            minView: 'month',
            forceParse: 0,
            format: "yyyy-mm-dd"
        });
    }
    if ($("[datatype='month']").length > 0) {
        $("[datatype='month']").datetimepicker({
            language: "zh-CN",
            weekStart: 1,
            todayBtn: 1,
            autoclose: 1,
            todayHighlight: 1,
            startView: 'year',
            minView: 'year',
            forceParse: 0,
            format: "yyyy-mm"
        });
    }
    if ($("[datatype='yearMonth']").length > 0) {
        $("[datatype='yearMonth']").datetimepicker({
            language: "zh-CN",
            weekStart: 1,
            todayBtn: 1,
            autoclose: 1,
            todayHighlight: 1,
            startView: 'year',
            minView: 'year',
            forceParse: 0,
            format: "yyyy-mm"
        });
    }
}

$Upenv.bindTimeControls = function () {
    if (!typeof ($('[name="startTime"]').datetimepicker) == "function") {
        return;
    }
    if (document.getElementsByName("startTime").length > 0 && document.getElementsByName("endTime").length > 0) {
        if (document.getElementById($(document.getElementsByName("startTime")[0]).attr("id")).nodeName == "INPUT" && document.getElementById($(document.getElementsByName("endTime")[0]).attr("id")).nodeName == "INPUT") {
            $('[name="startTime"]').datetimepicker('setStartDate', '2000-01-01 00:00');
            if ($('[name="endTime"]').val() != "") {
                $('[name="startTime"]').datetimepicker('setEndDate', $('[name="endTime"]').val());
            }
            $('[name="endTime"]').datetimepicker('setEndDate', '2050-01-01 00:00');
            if ($('[name="startTime"]').val() != "") {
                $('[name="endTime"]').datetimepicker('setStartDate', $('[name="startTime"]').val());
            }

            $('[name="startTime"]').change(function () {
                $('[name="endTime"]').datetimepicker('setStartDate', $('[name="startTime"]').val());
            });
            $('[name="endTime"]').change(function () {
                $('[name="startTime"]').datetimepicker('setEndDate', $('[name="endTime"]').val());
            });
        }
    }
}
$Upenv.closeProgress = function () {
    $('#progress' + $Upenv.progressId).remove();
    $('#backdrop' + $Upenv.progressId).remove();
}
$Upenv.openProgress = function (text) {
    var label = text;
    if (typeof (label) == 'undefined') {
        label = '';
    }
    var width = 300;
    var height = 20;
    var top = ($('body').height() * 0.8 - height) / 2;
    var left = ($('body').width() - width) / 2;

    $Upenv.progressId = $Upenv.getTimestamp();
    var backdrop = '<div id="backdrop' + $Upenv.progressId + '" style="z-index:50000;position: absolute;top: 0px; left: 0px;width: 100%;height: 100%;    opacity: 0.4; background: #fff;"></div>';
    var progress = '<div id="progress' + $Upenv.progressId + '" class="progress progress-striped active" style=" z-index:50001; position: absolute;top: ' + top + 'px;left: ' + left + 'px;width: ' + width + 'px;">';
    progress += '<div id="text' + $Upenv.progressId + '" style="position:fixed;width:' + width + 'px;text-align:center;">' + label + '</div><div class="progress-bar" role="progressbar" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100" style="width: 100%;">';
    progress += '</div></div>';
    $('body').append(backdrop).append(progress);
}
$Upenv.doAjax = function (options) {
    if (typeof (options.progress) != 'undefined' && options.progress) {
        try {
            $Upenv.openProgress('处理中');
        } catch (e) {
        }
    }
    if (options.data){
        if ($('#csrfToken').val()&&$('#csrfToken').val()!=''){
            options.data['csrfToken']=$('#csrfToken').val();
        }
    }else{
        if ($('#csrfToken').val()&&$('#csrfToken').val()!=''){
            options.data={
                csrfToken:$('#csrfToken').val()
            };
        }
    }
    var success = options.success;
    options.error = function (data) {
        if (data.responseJSON.statusCode == 300) {
            new $.zui.Messager(data.responseJSON.title + '：' + data.responseJSON.message, {
                type: 'danger' // 定义颜色主题
            }).show();
        }
    },
        options.success = function (data) {
            if (typeof (success) != 'undefined') {
                success(data);
            }
            if (typeof (options.progress) != 'undefined' && options.progress) {
                try {
                    $Upenv.closeProgress('');
                } catch (e) {
                }
            }
            if (typeof (data.statusCode) != "undefined") {
                try {
                    if (data.statusCode == 200) {
                        new $.zui.Messager(data.title + '：' + data.message, {
                            type: 'success' // 定义颜色主题
                        }).show();
                    }
                    if (data.statusCode == 300) {
                        new $.zui.Messager(data.title + '：' + data.message, {
                            type: 'danger' // 定义颜色主题
                        }).show();
                    }
                } catch (e) {
                }
            }
        }
    $.ajax(options);
}
$Upenv.getTimestamp = function () {
    return (new Date()).getTime();
}
$Upenv.getDate = function () {
    return $Upenv.formatDate(new Date());
}
$Upenv.getTime = function () {
    return $Upenv.formatTime(new Date());
}
$Upenv.getDateTime = function () {
    return $Upenv.formatDateTime(new Date());
}
$Upenv.formatDate = function (date) {
    return date.getFullYear().toString() + '-' + $Upenv.checkTime(date.getMonth() + 1) + '-' + $Upenv.checkTime(date.getDate());

}
$Upenv.formatTime = function (date) {
    return $Upenv.checkTime(date.getHours()) + ":" + $Upenv.checkTime(date.getMinutes()) + ":" + $Upenv.checkTime(date.getSeconds());

}
$Upenv.formatDateTime = function (date) {
    return date.getFullYear().toString() + '-' + $Upenv.checkTime(date.getMonth() + 1) + '-' + $Upenv.checkTime(date.getDate()) + ' ' + $Upenv.checkTime(date.getHours()) + ":" + $Upenv.checkTime(date.getMinutes()) + ":" + $Upenv.checkTime(date.getSeconds());

}
$Upenv.getNowYear = function () {
    return (new Date()).getFullYear();
}
$Upenv.checkTime = function (i) {
    if (i < 10) {
        i = "0" + i;
    }
    return '' + i;
}
$Upenv.fixedNumber = function (number, n) {
    n = parseInt(n);
    if (n > 20 || n < 0) {
        throw new RangeError('toFixed() digits argument must be between 0 and 20');
    }
    if (isNaN(number) || number >= Math.pow(10, 21)) {
        return number.toString();
    }
    if (typeof (n) == 'undefined' || n == 0) {
        return (Math.round(number)).toString();
    }

    var result = number.toString();
    var arr = result.split('.');

    // 整数的情况
    if (arr.length < 2) {
        return result;
        /*result += '.';
        for (var i = 0; i < n; i += 1) {
            result += '0';
        }*/

    }

    var integer = arr[0];
    var decimal = arr[1];
    if (decimal.length == n) {
        return result;
    }
    if (decimal.length < n) {
        return result;
        /*for (var i = 0; i < n - decimal.length; i += 1) {
            result += '0';
        }*/

    }
    result = integer + '.' + decimal.substr(0, n);
    var last = decimal.substr(n, 1);

    // 四舍五入，转换为整数再处理，避免浮点数精度的损失
    if (parseInt(last, 10) >= 5) {
        var x = Math.pow(10, n);
        result = (Math.round((parseFloat(result) * x)) + 1) / x;
        result = result.toFixed(n);
    }

    return result;
}


var Options1842;
$.GloableGoSelectItems = function (options) {
    //obj:必须   object   {name:value}
    //selectIds :必须 已选择id 数组   ['id1','id2']
    //functionName:必须 点击确定后调用方法名称
    //ZBLX:可选   指标类型
    //singleSelect:是否多选
    if (typeof (options.singleSelect) == "undefined") {
        options.singleSelect = false;
    }
    if (options.ZBLX == undefined) {
        options.ZBLX = "";
    }
    Options1842 = options;
    $Upenv.openDialog({
        title: '选择监测项目',
        iframe: 'hbBzJbxxController.do?goSelectItems&PFK_ID=' + options.PFK_ID + '&onClose=' + options.functionName + '&ZBLX=' + options.ZBLX + '&parms=' + encodeURI(JSON.stringify(options.obj)),
        width: 1000,
        height: 618,
        position: 'center',
        moveable: true
    });
}


function convert3to10(data) {
    data.lng1 = Math.round(data.lng1 * 1000000);
    data.lng2 = Math.round(data.lng2 * 1000000);
    data.lng3 = Math.round(data.lng3 * 1000000);
    data.lat1 = Math.round(data.lat1 * 1000000);
    data.lat2 = Math.round(data.lat2 * 1000000);
    data.lat3 = Math.round(data.lat3 * 1000000);
    var lng = Math.round(Number(data.lng1) + (Number(data.lng2) / 60) + (Number(data.lng3) / 3600)) * 1 / 1000000;
    var lat = Math.round(Number(data.lat1) + (Number(data.lat2) / 60) + (Number(data.lat3) / 3600)) * 1 / 1000000;
    if (isNaN(lng) || isNaN(lat)) {
        return ''
    }
    return lng + ',' + lat;
}

var Options1731;
$.selectMapPonit = function (options) {
    Options1731 = options;
    $Upenv.openDialog({
        title: '选择位置',
        iframe: 'mapController.do?goSelectPonit&centerPoint=' + convert3to10(options.initData),
        width: 2000,
        height: 1236,
        position: 'center',
        moveable: true
    });
}
selectPonitSuccess1731 = function (data) {
    Options1731.onSelectPonitSuccess(data);
}

//地图选点
function selectQYZX() {
    $.selectMapPonit({
        initData: {
            lng1: $("#JD1").val(),
            lng2: $("#JD2").val(),
            lng3: $("#JD3").val(),
            lat1: $("#WD1").val(),
            lat2: $("#WD2").val(),
            lat3: $("#WD3").val()
        }, onSelectPonitSuccess: function (data) {

            $("#JD1").val();
            $("#JD2").val();
            $("#JD3").val();
            $("#WD1").val();
            $("#WD2").val();
            $("#WD3").val();
            $("#QYZXJDDU").val(data.lng1);
            $("#QYZXJDFEN").val(data.lng2);
            $("#QYZXJDMIAO").val(data.lng3);
            $("#QYZXWDDU").val(data.lat1);
            $("#QYZXWDFEN").val(data.lat2);
            $("#QYZXWDMIAO").val(data.lat3);

            $("#JD1").val(data.lng1);
            $("#JD2").val(data.lng2);
            $("#JD3").val(data.lng3);
            $("#WD1").val(data.lat1);
            $("#WD2").val(data.lat2);
            $("#WD3").val(data.lat3);
        }
    });
}

function DownLoadFile(options) {
    var config = $.extend(true, {method: 'post'}, options);
    var $iframe = $('<iframe id="down-file-iframe" />');
    var $form = $('<form target="down-file-iframe" method="' + config.method + '" />');
    $form.attr('action', config.url);
    for (var key in config.data) {
        $form.append("<input type='hidden' name='" + key + "' value='" + config.data[key] + "' />");
    }
    $iframe.append($form);
    $(document.body).append($iframe);
    $form[0].submit();
    $iframe.remove();
}

function closeAndShow(msg) {//关闭弹窗后调用
    try {
        $('#list').datagrid('reload', $Upenv.getQueryParm('toolbar'));
    } catch (e) {
        console.log(e);
    }
    new $.zui.Messager('提示消息：' + msg, {
        type: 'success' // 定义颜色主题
    }).show();
}

//小数点后第三位数为5时,第二位数奇进偶不进 , 如:0.625=0.62 ; 0.615=0.62
function roundToTwoDecimalPlaces(number) {
    var roundedNumber = parseFloat(number).toFixed(2);
    var decimalPart = Math.round(number * 1000) % 10;
    if (decimalPart === 5 && Math.floor(number * 100) % 2 === 0) {
        roundedNumber = floatSub(roundedNumber,0.01);
    }
    return roundedNumber;
}


// 原理就是把小数变成整数，进行减法操作，用来解决精度问题
const floatSub=(arg1,arg2)=>{
    let r1, r2, m, n;
    try{
        r1=arg1.toString().split(".")[1].length
    }catch(e){r1=0}
    try{
        r2=arg2.toString().split(".")[1].length
    }catch(e){r2=0}
    m=Math.pow(10,Math.max(r1,r2));
    //动态控制精度长度
    n=(r1>=r2)?r1:r2;
    return ((arg1*m-arg2*m)/m).toFixed(n);
}


// 加法运算 核心思想是 把小数 × 10ⁿ 换算成整数 -> 运算 -> 运算结果 ÷ 10ⁿ 还原数值
const floatAdd=(arg1,arg2)=>{
    var r1, r2, m;
    try {
        r1 = arg1.toString().split(".")[1].length;
    } catch (e) {
        r1 = 0;
    }
    try {
        r2 = arg2.toString().split(".")[1].length;
    } catch (e) {
        r2 = 0;
    }
    m = Math.pow(10, Math.max(r1, r2));
    return (arg1 * m + arg2 * m) / m;
}

// 减法运算
const floatSub1=(arg1,arg2)=>{
    var r1, r2, m, n;
    try {
        r1 = arg1.toString().split(".")[1].length;
    } catch (e) {
        r1 = 0;
    }
    try {
        r2 = arg2.toString().split(".")[1].length;
    } catch (e) {
        r2 = 0;
    }
    m = Math.pow(10, Math.max(r1, r2));
    // 动态控制精度长度
    n = r1 >= r2 ? r1 : r2;
    return ((arg1 * m - arg2 * m) / m).toFixed(n);
}

// 乘法运算
const floatMul=(arg1,arg2)=>{
    if (arg1 && arg2) {
        var m = 0,
            s1 = arg1.toString(),
            s2 = arg2.toString();
        try {
            m += s1.split(".")[1].length;
        } catch (e) { }
        try {
            m += s2.split(".")[1].length;
        } catch (e) { }
        return (
            (Number(s1.replace(".", "")) * Number(s2.replace(".", ""))) /
            Math.pow(10, m)
        );
    }
}

// 除法运算
const floatDiv=(arg1,arg2)=>{
    var t1 = 0,
        t2 = 0,
        r1,
        r2;
    try {
        t1 = arg1.toString().split(".")[1].length;
    } catch (e) { }
    try {
        t2 = arg2.toString().split(".")[1].length;
    } catch (e) { }

    r1 = Number(arg1.toString().replace(".", ""));

    r2 = Number(arg2.toString().replace(".", ""));
    return (r1 / r2) * Math.pow(10, t2 - t1);
}
