document.writeln("<style>");
document.writeln("*{ margin: 0px; padding: 0px; }");
document.writeln("img, input, button { border: none; outline: none; }");
document.writeln("a { color: #333333; }");
document.writeln("a:hover { color: #00589e; cursor: pointer; text-decoration: none; }");
document.writeln("ul li, ol li { list-style-type: none; }");
document.writeln("body { background-color: #ffffff; font-family: \"microsoft Yahei\"; }");
document.writeln(".fl { float: left; }");
document.writeln(".fr { float: right; }");
document.writeln(".clearfix { zoom: 1; }");
document.writeln(".clearfix:after { content: \"020\"; height: 0px; display: block; overflow: hidden; clear: both; box-sizing: border-box;}");
document.writeln(".inner,.in { width: 1200px; margin: 0 auto; }");
document.writeln(".zoom { min-height: 496px!important;}");
    document.writeln(".footer {width: 100%;height: 120px;text-align: center; background-color: #1554c3;padding-top:10px;}");
    document.writeln(".footer01 {width: 110px;height: 55px;margin: 20px 100px 0 130px;}");
    document.writeln(".footer02 {width: 550px; margin-top: 0px;}");
    document.writeln(".footer02 p {text-align: center; padding-right: 20px;margin: 0 auto;}");
    document.writeln(".footer02 p a,.footer02 p span {font-size: 14px; color: #ffffff;padding-right: 10px;}");
    document.writeln(".footer03 {width: 52px;height: 64px; float: right;margin-top: 10px;margin-right: 160px;}");
    document.writeln(".sgwab {vertical-align: middle;    margin-top: -4px;display: inline-block;margin-right: 2px;}");
    document.writeln("</style>");
    document.writeln("<div class=\"footer\">");
    document.writeln("    <div class=\"in clearfix\" ergodic=\"serve\" barrierfree_zone_dsc=\"服务区,当前为网页底部服务区，有党政机关标志、纠错、主办单位、icp备案号、网站标识码、公安备案号、网站地图、网站声明等服务内容。\">");
    document.writeln("       <a href=\'https://zfwzgl.www.gov.cn/exposure/jiucuo.html?site_code=3200000043&url=http%3A%2F%2Fsthjt.jiangsu.gov.cn%2F\'  target=\'_blank\'> <img class=\"footer01 fl\" src=\"http://sthjt.jiangsu.gov.cn/picture/0/1707211139234237910.png\" alt=\"\"></a>");
    document.writeln("        <div class=\"footer02 fl\">");
    document.writeln("            <p>");
    document.writeln("                <span>主办单位：江苏省生态环境厅</span>");
    document.writeln("                <span>ICP备案编号：<a href=\"http://beian.miit.gov.cn/\" target=\"_blank\">苏ICP备2026007384号</a></span>");
    document.writeln("            </p>");
    document.writeln("            <p>");
    document.writeln("                <span>联系地址：南京市江东北路176号</span>");
    document.writeln("                <span>邮编：210036</span>");
    document.writeln("                <span>电子邮件：xxzx@jshb.gov.cn</span>");
    document.writeln("            </p>");
    document.writeln("            <p>");
    document.writeln("                <a href=\"\" target=\"_blank\" style=\'display: none;\'></a>");
    document.writeln("                <a href=\"/col/col84039/index.html\" target=\"_blank\">网站声明</a>");
    document.writeln("                <span><img class=\"sgwab\" src=\"http://sthjt.jiangsu.gov.cn/picture/0/s_b4266666d3a34f4286521cf6e5e33f02.png\">苏公网安备<a href=\"http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=32010602010370\" target=\"_blank\">32010602010370号</a></span>");
    document.writeln("            </p>");
    document.writeln("            <p>");
    document.writeln("                <span>政府网站标识码：3200000043</span>");
    document.writeln("                <a href=\"/col/col84037/index.html\"  target=\"_blank\">网站地图</a>");
    document.writeln("            </p>");
    document.writeln("        </div>");
    document.writeln("         <a href=\'https://bszs.conac.cn/sitename?method=show&id=105DEDFB7C8921CDE053012819AC10D5\'  target=\'_blank\'> <img class=\"footer03 fr\" src=\"http://sthjt.jiangsu.gov.cn/picture/241/2111261500538006916.png\" alt=\"\"></a>");
    document.writeln("    </div>");
    document.writeln("</div>");
document.writeln("<style>");
document.writeln("    /* 2022通用底部适老化样式 */");
document.writeln("    .old_type .footer {");
document.writeln("        height: auto;");
document.writeln("        background-color: #1c6ebd;");
document.writeln("        padding: 46px 0 20px;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer>div {");
document.writeln("        position: relative;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer01 {");
document.writeln("        position: absolute;");
document.writeln("        right: 0;");
document.writeln("        bottom: 20px;");
document.writeln("        margin: 0;");
document.writeln("        float: none;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer03 {");
document.writeln("        position: absolute;");
document.writeln("        left: 0px;");
document.writeln("        bottom: 18px;");
document.writeln("        margin: 0;");
document.writeln("        float: none;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer02 {");
document.writeln("        width: 100%;");
document.writeln("        margin-top: 0;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer02 p {");
document.writeln("        padding-right: 0;");
document.writeln("    }");
document.writeln("");
document.writeln("    .old_type .footer02 p a,");
document.writeln("    .old_type .footer02 p span {");
document.writeln("        font-size: 32px;");
document.writeln("        line-height: 60px;");
document.writeln("        padding-right: 0;");
document.writeln("    }");
document.writeln("</style>");
$(function () {
    var dqymbodyclass = $("body").attr("class");
    if (dqymbodyclass == "old_type") {
        $("body a").each(function () {
            var dqwzlmbthdqlj = $(this).attr("href");
            var dqwzlmbthdqmc = $(this).text();
            if (dqwzlmbthdqlj == '/index.html') {
                if (dqwzlmbthdqmc == '首页') {
                    $(this).attr("href", "/col/col87869/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83811/index.html') {
                if (dqwzlmbthdqmc == '机构概况') {
                    $(this).attr("href", "/col/col87870/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col89660/index.html') {
                if (dqwzlmbthdqmc == '机构概况') {
                    $(this).attr("href", "/col/col87870/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col89660/index.html') {
                if (dqwzlmbthdqmc == '厅领导') {
                    $(this).attr("href", "/col/col87870/index.html");
                }
            }

            if (dqwzlmbthdqlj == '/col/col83968/index.html') {
                if (dqwzlmbthdqmc == '新闻中心') {
                    $(this).attr("href", "/col/col87871/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col84025/index.html') {
                if (dqwzlmbthdqmc == '新闻中心') {
                    $(this).attr("href", "/col/col87871/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83544/index.html') {
                if (dqwzlmbthdqmc == '政府信息公开') {
                    $(this).attr("href", "/col/col87872/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83605/index.html') {
                if (dqwzlmbthdqmc == '政府信息公开') {
                    $(this).attr("href", "/col/col87872/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83804/index.html') {
                if (dqwzlmbthdqmc == '生态环境质量') {
                    $(this).attr("href", "/col/col87873/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83805/index.html') {
                if (dqwzlmbthdqmc == '生态环境质量') {
                    $(this).attr("href", "/col/col87873/index.html");
                }
            }
            if (dqwzlmbthdqlj == '/col/col83817/index.html') {
                if (dqwzlmbthdqmc == '政务服务入口') {
                    $(this).attr("href", "/col/col87874/index.html");
                }
            }
        });
    }
})