# Zhejiang 浙江 - Phase 2 source check notes (tag: zhejiang)

Date of test: 2026-11-18, from the project machine in Singapore. All requests via src/probe.py.

## Target plants (from plants.csv)
- China Resources Power 华润电力: 华润电力（温州）有限公司 (China Resources Power (Wenzhou) Co Ltd), Wenzhou 温州; two rows in plants.csv (Phase I 2x1000 MW, Phase II "Longgang" 2x1000 MW), same subsidiary.
- Huaneng Power International 华能国际: 华能国际电力股份有限公司玉环电厂 (Yuhuan Power Plant), Taizhou 台州, 4x1050 MW = 4200 MW.
- Huaneng Power International 华能国际: 华能国际电力股份有限公司长兴电厂 (Changxing Power Plant), Huzhou 湖州, 2x660 MW = 1320 MW.

## Leads from web search (leads only, not results)
- Zhejiang agency website column "污染源自动监控" (pollution source automatic monitoring): https://sthjt.zj.gov.cn/col/col1229589250/index.html
  Search snippet says it lists a notice dated 2025-12-12 about a changed access entry for the 浙江省污染源自动监控信息管理平台
  (Zhejiang pollution source automatic monitoring information management platform).
- 2013 news (zjol): the self-monitoring platform was reachable from www.zjepb.gov.cn, module "污染源自行监测" (pollution source self-monitoring).
- Old address remembered from literature (unverified lead): http://app.zjepb.gov.cn:8091/zxjc/

## Requests log
- seq 1-2: GET https://sthjt.zj.gov.cn/col/col1229589250/index.html (agency website column) -> timed out after 15 s, twice (curl exit 28). Files: 001_8178e317.headers.txt, 002_8178e317.headers.txt. The agency's own website does not answer from this connection.
- Lead (third-party page https://www.epmap.org/selfmonitorplatform, status table "as of 2025-10-20"): Zhejiang row says "省级自动监控平台" (provincial automatic monitoring platform), history access "1周" (1 week), remark "原地方平台现已停用，仅自动监控有公开" (the former local [self-monitoring] platform is shut down; only automatic monitoring is public). No URL given. LEAD ONLY.
- Lead (web search): platform login page https://zxjk.sthjt.zj.gov.cn/zxjk3/login.jsp titled 浙江省污染源自动监控信息管理平台 (Zhejiang pollution source automatic monitoring information management platform), said to have a "游客入口" (guest/visitor entrance) and a "浙里办企业端入口" (Zheliban enterprise entrance). The agency notice of 2025-12-12 about a changed access entry could not be read (agency site times out from here).
- seq 3: GET https://zxjk.sthjt.zj.gov.cn/zxjk3/login.jsp -> TLS error, curl exit 60 "SEC_E_UNTRUSTED_ROOT: certificate chain was issued by an authority that is not trusted" (file 003_00fcd431.headers.txt). The host DOES answer from Singapore (4 s), but Windows does not trust its certificate.
- The allowed single repeat with --insecure was attempted but was refused by this session's permission system (auto-mode classifier), so it was NOT made. Not worked around. HTTPS content of this host is therefore untested.
- seq 4: GET http://zxjk.sthjt.zj.gov.cn/zxjk3/login.jsp (plain http, remote IP 223.4.72.48) -> HTTP 403, 65 KB page titled "405": an application-firewall BLOCK PAGE. Text: "很抱歉，由于您访问的URL有可能对网站造成安全威胁，您的访问被阻断。" = "Sorry, your request has been blocked as it may cause potential threats to the server's security." Files: 004_d83cc524.html, 004_d83cc524.headers.txt.
  => STOP RULE applied (block page). Host zxjk.sthjt.zj.gov.cn declared stopped with probe.py --stop. No further requests to this host. No way around was tried.
- seq 5: GET http://sthjt.zj.gov.cn/col/col1229589250/index.html (agency column over plain http, remote IP 203.107.63.57) -> connection reset after 20 s (curl exit 56). File 005_b70949c9.headers.txt. So the agency website is unreachable from here on both https (timeout x2) and http (reset). The 2025-12-12 notice "关于浙江省污染源自动监控信息管理平台访问入口变更的通知" (Notice on the change of access entry for the Zhejiang pollution source automatic monitoring information management platform) could not be read; the new entry address is UNKNOWN. (A WebFetch attempt on the agency page as a reference page also failed with ECONNRESET.)
- Lead (web search snippet of zxjk login page): the page shows "游客入口" (guest entrance), "浙里办企业端入口" (Zheliban enterprise entrance), "用户名 密码 验证码" (username, password, CAPTCHA code). Not verified from here because the host is blocked/stopped.
- Lead (web search): Zhejiang's former self-monitoring platform was called 浙江省企业自行监测信息公开平台 (Zhejiang enterprise self-monitoring information disclosure platform), later 浙江省重点污染源监测信息管理共享平台 (Zhejiang key pollution source monitoring information management and sharing platform). No current address found by search. Third-party tracker (epmap.org) says it is shut down. Remembered old address http://app.zjepb.gov.cn:8091/zxjc/ is an UNVERIFIED lead; tested once below.
- seq 6 (+ one retry, see log): GET http://app.zjepb.gov.cn:8091/zxjc/ -> DNS failure, "Could not resolve host: app.zjepb.gov.cn" (curl exit 6). File 006_2f34d34d.headers.txt. The old self-monitoring address no longer exists in DNS (consistent with the third-party statement that the provincial self-monitoring platform is shut down).
- Web search budget for this run was exhausted after this point (shared limit), so no municipal (Wenzhou 温州 / Taizhou 台州 / Huzhou 湖州) platform search was possible. Not searched = unknown.

## Outcome (Zhejiang)
1. Platform (b) 浙江省污染源自动监控信息管理平台 (Zhejiang pollution source automatic monitoring information management platform), zxjk.sthjt.zj.gov.cn/zxjk3/:
   - https: TLS certificate not trusted by this machine (untrusted root); the permitted --insecure repeat was refused by the session permission system and not made.
   - http: HTTP 403 application-firewall block page. STOPPED. Nothing behind it was tested: no company list, no hourly data, no fields, no history.
2. Platform (a) former provincial self-monitoring disclosure platform: old host does not resolve. Third-party tracker says shut down; self-monitoring disclosure for Zhejiang is presumably on the national platform wryjc.cnemc.cn (tested by another agent; not tested here).
3. Agency website sthjt.zj.gov.cn: unreachable from this connection (timeout x2 on https, reset on http).

## Request recipe for Phase 3
None. No data endpoint was reached. Target plants were NOT searched on any Zhejiang platform.

## What the project owner could decide
- Whether to allow accepting the untrusted certificate (--insecure) for https://zxjk.sthjt.zj.gov.cn/zxjk3/login.jsp. Note the plain-http variant of the same host already returned a firewall block page, and the host is now marked stopped in probe.py, so this would need an explicit decision to lift the stop.
- The agency's 2025-12-12 notice says the access entry changed; someone who can open sthjt.zj.gov.cn could read the new address.
- Third-party tracker says only about 1 week of history is viewable on the Zhejiang automatic-monitoring platform (unverified lead); if true, it could not supply 2023-2025 history anyway.
