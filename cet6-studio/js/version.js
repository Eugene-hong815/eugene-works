/* 站点版本的唯一出处。
   sw.js 的缓存名、设置页显示的版本号都从这里取：发版只改这一处，
   漏改的后果是回访时静态资源命中旧缓存，用户拿到的是上一版。 */
(function (global) {
  global.CET6_VERSION = "116";
  global.CET6_RELEASE_DATE = "2026-12-26";
})(typeof self !== "undefined" ? self : this);
