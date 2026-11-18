# Qingyue Data 青悦数据 (data.epmap.org) - paid archive check, 19 Nov 2026

Question from the owner: what does the paid archive cost, does it cover Huaneng Pingliang 华能平凉, and does
it include flue gas flow? Reading only: no account, no payment, no sign-in. 12 requests from Singapore, one at
a time through src/probe.py (tag `qingyue`). Two pages saved earlier in Phase 2 were reused
(`../../datasets/phase2/026_3fd0f66d.html` home page, `032_2d7a7843.html` product page).

## Requests

| # | Request | Result |
|---|---|---|
| 001 | GET www.epmap.org/selfmonitorplatform | 200. Qingyue's table of which provincial platforms are public, "updated to 20 Oct 2025". |
| 002 | GET data.epmap.org/mcp | 200. Billing rules for the data service. |
| 003 | GET data.epmap.org/cooperation | Redirected to the sign-in page sso.epmap.org (微信登录 WeChat login / 密码登录 password login / 免密码登录 login without password). Not pursued. |
| 004 | GET data.epmap.org/partner | 200. "合作方式说明 - 暂无数据" (cooperation terms: no data shown). |
| 005-009 | GET data.epmap.org/_nuxt/*.js | 200. The site's own page scripts, read to see how the public product page loads its download list. |
| 010 | GET data.epmap.org/api/data_down?product=polem | 200. The list of download options the public product page loads. |
| 011 | POST data.epmap.org/api/dw_search_api (company-name lookup for "华能平凉") | 403 "CSRF验证失败" (form-token check failed). The page sends a token from a cookie named csrftoken; no response so far had given an anonymous visitor that cookie. |
| 012 | GET data.epmap.org/api/categories | 200, no cookie issued. So the lookup and the price-quote step work only for a signed-in visitor. Stopped here; host recorded in logs/stops/data.epmap.org.txt. |

## What the public pages say

**Price (answered).** The self-monitoring product 自行监测 has two priced tools (032 product page, embedded data):
- `get_companies` 基础资料 (company basics): 0.01 yuan per record returned.
- `get_monitoring_data` 监测数据（2024年及以后） (monitoring data, 2024 and later): **0.0004 yuan per record returned**
  ("每条数据" = per record). Start date no earlier than 2024-01-01. Up to 200 records per page.
- Billing (002): "计费 = 目标工具单价 × 返回条数" (charge = the tool's unit price x records returned). Paid from an
  account balance topped up in advance (充值). An access key from the account is needed.
- Home page (026): downloads are charged at the listed price; research or education partners can apply for a
  discount by sending proof of affiliation; refunds are possible if the quality is unacceptable. The discount
  terms themselves are behind the sign-in (003).
- The older download product "监测数据" (monitoring data, chosen by year) shows its price only in the quote
  step, which needs sign-in. Not known.

**Coverage (partly answered).**
- 010: 甘肃 (Gansu) is in the province list of both the older product (33 provinces) and the 2024-and-later
  product (20 provinces: Yunnan, Inner Mongolia, Tianjin, Ningxia, Anhui, Shandong, Shanxi, Xinjiang, Jiangsu,
  Hebei, Henan, Zhejiang, Hainan, Hubei, Hunan, Gansu, Fujian, Liaoning, Chongqing, Shaanxi).
- 001: Qingyue's own table lists Gansu as 省级平台 (provincial platform) with 3年 (3 years) of history.
- Whether Huaneng Pingliang itself is in the archive, for which months, and how complete: **not known**. The
  company lookup and the quote step (which shows a month-by-month count chart and a data sample before
  payment) need sign-in.
- Of interest for later: Shandong, Jiangsu, Inner Mongolia, Hunan, Hebei, Henan, Anhui and others that did not
  load or were walled from Singapore are in the 2024-and-later list. Company-level coverage equally unknown.

**Flow (probably not included).** The published record layout (032) is one record per company, monitoring
point, pollutant and time:
`company` 公司名称, `monitor` 监测点位 (point), `pollution_type`, `monitor_info` 污染物名称 (pollutant name),
`monitor_value` 监测值 (value), `unit`, `zs_value` 折算值 (oxygen-corrected value), `threshold` 超标限值 (limit),
`exceed_flag`, `times` 超标倍数, `data_status`, `remark` 备注, `pubtime` 监测时间 (time). The 2024-and-later
sample adds `re_type` (hour / day), `min_cal_value`, `max_cal_value`, `release_time`, `monitor_way` (auto /
manual), `exceed_type`, `province`, `discharge_amount` (排放量, discharge amount; empty in the sample), `syear`.
There is **no flow, oxygen, temperature or moisture field**. On the Gansu platform flow is a column repeated
on each pollutant row, not a pollutant of its own, so unless Qingyue stores it as extra `monitor_info` rows it
is not in the archive. `discharge_amount` would allow flow to be worked back (amount / concentration) if it is
filled for Gansu; the only sample shown is a water outlet with it empty. Not known either way.

## Cost estimate for Huaneng Pingliang (my arithmetic, not a quote)

Six stacks x three pollutants x 24 hours = 432 records per day if every hour is published.
- January 2024 to March 2026 (nine training quarters, 821 days): at most 354,672 records = about 142 yuan.
  At the publication rate seen in the saved months (about 9,400 records a month): about 254,000 records =
  about 100 yuan.
- Through October 2026 (1,035 days): at most 447,120 records = about 179 yuan.
- Before 2024 would need the older download product, price unknown. Not needed for a test that starts in 2024.

## What would be needed to go further (owner's decision)

- An account (sign-in is by WeChat, password or one-time code; what registration asks for was not looked at)
  and a top-up. Both are the owner's to do.
- Cheapest certain answer on coverage and flow: either ask Qingyue (support@epmap.org; draft in
  `../enquiry_draft.md`) or, with an account, one three-record query for Pingliang (about 0.001 yuan).
