/* 六级冲刺台 · 离线缓存
 *
 * 静态资源走 stale-while-revalidate：命中缓存立刻给出去，同时后台再拉一次写回。
 * 首屏 89 个脚本合计 3.8 MB，之前每来一次网络就等一次，弱网回访等于重下整站；
 * 缓存键随版本变（js/version.js），activate 时整批清掉旧版本，所以不会跨版混用。
 * 页面本体仍然 network-first，让新发版当场可见。
 */
importScripts("js/version.js");

const CACHE = "cet6-v" + self.CET6_VERSION;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function put(req, res) {
  return caches.open(CACHE).then((cache) => cache.put(req, res)).catch(() => {});
}

/* 断网兜底：资源本身取不到时不要拿 index.html 顶替，
   把一段 HTML 当 js 执行会变成语法错误，比直接失败更难排查。 */
function cachedOnly(req, cache) {
  return cache.match(req)
    .then((hit) => hit || cache.match(req, { ignoreSearch: true }))
    .then((hit) => hit || fetch(req).then((res) => { put(req, res.clone()); return res; }));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  /* 词典真人发音：内容不会变，跨域拿到的是 opaque 响应（res.ok 为 false），
     所以按 opaque 判断能否入缓存；命中后同一词再听不走网络。 */
  if (url.host === "dict.youdao.com") {
    event.respondWith(
      caches.open(CACHE).then((cache) => cache.match(req).then((hit) => hit ||
        fetch(req).then((res) => {
          if (res && (res.ok || res.type === "opaque")) put(req, res.clone());
          return res;
        })))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  /* 同步接口不进缓存：它返回的是每个人的学习状态，缓存命中会给出旧的一份，
     而且这个端点本来就不该被离线化。 */
  if (url.pathname.indexOf("/functions") === 0) return;

  /* 精听按句 seek 发的是字节区间请求。缓存里存的是整份响应，区间请求命中不了，
     206 又不允许写进 Cache API，所以带 Range 的一律交回浏览器直连。 */
  if (req.headers.has("range")) return;

  const cacheP = caches.open(CACHE);

  if (req.mode === "navigate" || url.pathname === "/" || /\/index\.html$/.test(url.pathname)) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) put(req, res.clone());
        return res;
      }).catch(() => cacheP.then((cache) => cachedOnly(req, cache)))
    );
    return;
  }

  event.respondWith((function () {
    const refresh = fetch(req).then((res) => {
      if (res && res.ok) put(req, res.clone());
      return res;
    }).catch(() => null);
    event.waitUntil(refresh);
    return cacheP.then((cache) => cache.match(req).then((hit) => {
      if (hit) return hit;
      return refresh.then((res) => res || cache.match(req, { ignoreSearch: true }));
    }));
  })());
});
