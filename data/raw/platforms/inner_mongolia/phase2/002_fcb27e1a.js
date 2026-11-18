/**
 * 
 */
$(function(){
    $Upenv.ComboBoxArea('JBXX_SHENG_CODE', 'JBXX_SHENG_NAME', 'JBXX_SHI', 'JBXX_XIAN', '', '');
    
    getData();
    $(".paging_l .1").click(function (){
         if(currentPage!=1){
             currentPage=1;
             getData();
         }
    })
    $(".paging_l .2").click(function (){
         if(currentPage!=1){
             currentPage--;
             getData();
         }
    })
    $(".paging_l .3").keydown(function(e){
        if(e.keyCode ==13){
           if($(this).val()>=1&&$(this).val()<=maxPage){
               currentPage=$(this).val();
           }else if($(this).val()<1){
               currentPage=1;
           }else if($(this).val()>maxPage){
               currentPage=maxPage;
           }
           getData();
        }
    })
   
     $(".paging_l .4").click(function (){
         if(currentPage<maxPage){
             currentPage++;
             getData();
         }
    })
     $(".paging_l .5").click(function (){
         if(currentPage<maxPage){
             currentPage=maxPage;
             getData();
         }
    })
    $(".paging_l .6").click(function (){
          getData();
    })
    
})
var currentPage=1;
var startTime,endTime;
var maxPage;
function getData(){
    
    $(".mask").css({
        "width": $(".center").width()+50,
        "position": "absolute",
        "height": $(".center").height()+25,
        "top": 0,
        "text-align": "center",
        "background": "rgba(208, 208, 208, 0.26)",
        "z-index": 5000,
    })
   
    startTime=new Date(); 
    var  JBXX_SHI,JBXX_XIAN,QYMC;
    JBXX_SHI=$("#JBXX_SHI").val();
    JBXX_XIAN=$("#JBXX_XIAN").val();
    QYMC=$("#QYMC").val();
    var ajaxObj = {
            async : false,
            cache : false,
            type : 'POST',
            url : 'publishEnterpriseList.action'+'?csrfToken='+$('#csrfToken').val(),
            data:{page:currentPage,rows:10,SHI:JBXX_SHI,XIAN:JBXX_XIAN,QYMC:QYMC},
            dataType : "json",
            success : function(data) {
                listData(data);
                endTime=new Date(); 
                $("#useTime").html((endTime-startTime)/1000); 
                $(".paging_l .3").val(currentPage);
                $("#mask").hide();
            }
        }
        $.ajax(ajaxObj);
}
function listData(data){
   var html=[];
   html.push('<tr><th width="90" style="text-align: center;">序号</th><th width="150">行政区</th><th width="510">企业名称</th></tr>');
   $("#total").html(data.total); 
   maxPage=Math.ceil(data.total/10);
   $("#totalPage").html('共'+Math.ceil(data.total/10)+'页');
   if(data.total==0){
       $("#start").html('-'); 
       $("#end").html('-'); 
   }
   var rows=data.rows;
  
   for(i in rows){
       var row=rows[i];
       if(i==0){
           $("#start").html(row.tempRowNumber);  
       }else{
           $("#end").html(row.tempRowNumber);  
       }
       if(i%2==0){
           html.push('<tr><td style="text-align: center;">');
       }else{
           html.push('<tr class="cur"><td style="text-align: center;">');
       }
       
       html.push(row.tempRowNumber);
       html.push('</td><td>');
       html.push(row.area);
       html.push('</td><td><a style="color: #2196F3; cursor: pointer;"  onClick="detail(\'');
       html.push(row.ID);
       html.push('\')">');
       html.push(row.QYMC);
       html.push('</a></td></tr>');
   }
   $("#dataTable").html(html.join('')); 
   $("#dataTable").closest(".tab-list").toggleClass("is-empty", rows.length === 0);
}
function detail(ID){
    window.open(basePath()+'publishEnterpriseInfo.action?back=list&ID='+ID);
}
//市县级联下拉菜单

var areadata1442=[];
function queryThisPageShiXian(codeSheng,nameSheng,selectShi,selectXian,objectShi,objectXian){
    $("#"+codeSheng).val(shengpid);
    $("#"+nameSheng).val(shengName);
    
    if(areadata1442.length>0){
        var currentdata=areadata1442;
    }else{
        $.ajax({
            url: "publishGetArea.action"+'?csrfToken='+$('#csrfToken').val(),
            data: { },
            async : false,
            dataType: "json",
            type:"post",
            success: function(data) {
                
                currentdata=data;
                areadata1442=currentdata;
            } 
        });
    }
    var firstOption = "<option value=\"\">请选择市</option>";
    $("#"+selectShi).append(firstOption);
    var firstOption = "<option value=\"\">请选择县</option>";
    
    $("#"+selectXian).empty();
    $("#"+selectXian).append(firstOption);
    for(var i=0;i<currentdata.length;i++){
        var option = "<option value="+currentdata[i].C_ID+">"+currentdata[i].C_NAME+"</option>";
        $("#"+selectShi).append(option);
        if(currentdata[i].C_ID==objectShi){
            var child=currentdata[i].children;
            $("#"+selectXian).empty();
            var firstOption = "<option value=\"\">请选择县</option>";
            $("#"+selectXian).append(firstOption);
            if(child.length==0){
                $("#"+selectXian).removeAttr('datatype');
            }else{
                //$("#"+selectXian).attr('datatype','*');
            }
            for(j=0;j<child.length;j++){
                 option = "<option value="+child[j].C_ID+">"+child[j].C_NAME+"</option>";
                $("#"+selectXian).append(option);
            }
        }
    }
    if(objectShi != "" ){
          $("#"+selectShi).val(objectShi);
    }
    if(objectXian != ""){
          $("#"+selectXian).val(objectXian);
    }
     $("#"+selectShi).change(function(){
        for(var i=0;i<areadata1442.length;i++){
            if(areadata1442[i].C_ID==$(this).val()){
                var child=areadata1442[i].children;
                $("#"+selectXian).empty();
                var firstOption = "<option value=\"\">请选择县</option>";
                $("#"+selectXian).append(firstOption);
                if(child.length==0){
                    $("#"+selectXian).removeAttr('datatype');
                }else{
                    //$("#"+selectXian).attr('datatype','*');
                }
                for(j=0;j<child.length;j++){
                    var option = "<option value="+child[j].C_ID+">"+child[j].C_NAME+"</option>";
                    $("#"+selectXian).append(option);
                }
                break;
            }
        }
    }); 
}
