// Keep previews and local tests out of the production counter.
if (["kuznetsovad.site", "www.kuznetsovad.site"].includes(location.hostname)) {
  const id = 109495831;
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = Date.now();
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + id;
  document.head.append(tag);
  window.ym(id, "init", {
    ssr: true, webvisor: true, clickmap: true, ecommerce: "dataLayer",
    referrer: document.referrer, url: location.href, accurateTrackBounce: true, trackLinks: true
  });
}
