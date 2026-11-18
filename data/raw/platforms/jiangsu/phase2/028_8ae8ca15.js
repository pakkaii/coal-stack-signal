/**
 * 部署模式配置文件
 *
 * 用途：控制前端走"前后端分离 + 网关鉴权"还是"原前后端不分离"两种部署模式。
 * 切换模式只需修改本文件的 mode 字段，业务代码无需任何改动。
 *
 * 部署说明：
 *   1) 前后端分离模式（mode='gateway'）：
 *      - 前端静态资源部署到 nginx（extranet 目录整体放置在 nginx html 下）
 *      - 后端 war 部署到 tomcat 集群
 *      - 网关独立部署，所有业务 API 通过网关代理
 *      - 网关需配置 CORS（具体 origin，允许 credentials）
 *
 *   2) 原前后端不分离模式（mode='classic'）：
 *      - 前端静态资源继续打进 war 包的 webapp 目录
 *      - 后端 war 部署到 tomcat
 *      - 不需要网关，所有 API 走同源相对路径
 *
 * 注意：以下所有地址、client_id、client_secret 均为示例值，
 *       实际部署时请由运维按环境（生产/测试/开发）替换为本环境的真实值。
 */
window.DeployConfig = (function() {

    // ========== 部署模式开关 ==========
    // 'gateway'：前后端分离 + 网关鉴权
    // 'classic'：原前后端不分离模式
    var mode = 'gateway';

    // ========== 网关配置（仅 mode='gateway' 时生效） ==========
    var gateway = {
        realUrl: 'https://data.jszwfw.gov.cn:18001/kfwz-gateway/rest/',
        // OAuth2.0 token 申请相关
        oauth: {
            tokenUrl: '/oauth/token',
            
            // token 缓存键名（localStorage 中存储 token 用的 key）
            storageKey: '_kfwz_oauth_token',

            // token 申请超时（毫秒）
            timeout: 10000
        }
    };

    return {
        mode: mode,
        gateway: gateway
    };
}());
