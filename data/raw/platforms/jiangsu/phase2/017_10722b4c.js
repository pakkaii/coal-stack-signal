const loginUrl = location.host.indexOf('11667') > -1
? 'http://192.168.252.119:11667/shencai-sso/login?pagePublishTicket=94d7032c780943fb9bb12c308a3bebc5'
: 'http://ywxt.sthjt.jiangsu.gov.cn:18181/cas/login?pagePublishTicket=8de04b2a869a41eb81965fd4787bce23'
const getUrlParams = () => {
  const obj = {}
  const [,paramsStr] = location.search.split('?')
  if (!paramsStr) return obj
  const params = paramsStr.split('&')
  params.forEach(item => {
    const [ key, value ] = item.split('=')
    obj[key] = value
  })
  return obj
}
const loadScript = src => {
  const head = document.head || document.getElementsByTagName('head')[0]
  const script = document.createElement('script')
  script.type = 'text/javascript'
  script.src = src
  head.appendChild(script)
  return new Promise((resolve) => {
    script.onload = () => {
      resolve()
    }
    script.onerror = (e) => {
      console.log(e)
    }
  })
}
const throttle = (fn, delay = 200) => {
  let timer = null
  return function() {
    if (timer) {
      return
    }
    timer = setTimeout(() => {
      fn.apply(this, arguments)
      timer = null
    }, delay)
  }
}

const debounce =  (fn, delay = 200) => {
  let timer = null
  return function() {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      fn.apply(this, arguments)
      timer = null
      clearTimeout(timer)
    }, delay)
  }
}
const getPublicTicket = async() =>{
  let url = 'https://hblp.jsshbt.cn/ptl/service/ptl/common/getticketloginyouke'
  let publicTicket = ''
  const res = await fetch(url).then(response => response.json())
  if (res.status === '1') {
    publicTicket = res.data
    localStorage.setItem('publicTicket', publicTicket);
  }
  // return {'publicTicket': publicTicket}
}
module.exports = {
  loginUrl,
  getUrlParams,
  loadScript,
  throttle,
  debounce,
  getPublicTicket
}