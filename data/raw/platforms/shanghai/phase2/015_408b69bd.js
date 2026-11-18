function setTab(name,cursel,n,baseId){
 for(i=1;i<=n;i++){
  var menu=document.getElementById(name+i);
  var con=document.getElementById("con_"+name+"_"+i);
  if(i==cursel){
	  menu.className="hover";
	  con.style.display="block";
		if(cursel != 1){
			var iframeSrc = con.getElementsByTagName('iframe')[0].src;
			if(cursel==2){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/wryInfo.jsp?baseId='+baseId;
			}else if(cursel==3){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/pullicationInfo.jsp?baseId='+baseId;
			}else if(cursel==4){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/xzxkInfo_main.jsp?baseId='+baseId;
			}else if(cursel==5){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/yjyaInfo.jsp?baseId='+baseId;
			}else if(cursel==6){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/otherInfo.jsp?baseId='+baseId;
			}else if(cursel==7){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/jcsj/jcsj_tab.jsp?baseId='+baseId;
			}else if(cursel==8){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/jcsj/sgjcsj_tab.jsp?baseId='+baseId;
			}else if(cursel==9){
				con.getElementsByTagName('iframe')[0].src = basePath+'/jsp/view/lsbg/lsbgIndex.jsp?baseId='+baseId;
			}
		}
  }else{
		menu.className="";
		con.style.display="none"
  }
 }
}
function setTab2(name,cursel,n){
 for(i=1;i<=n;i++){
  var menu=document.getElementById(name+i);
  var con=document.getElementById("con_"+name+"_"+i);
  if(i==cursel){
	  menu.className="hover";
	  con.style.display="block";
  }else{
		menu.className="";
		con.style.display="none"
  }
 }
}