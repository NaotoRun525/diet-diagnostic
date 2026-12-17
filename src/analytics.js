// 計測まわり: GA4 (環境変数 REACT_APP_GA_MEASUREMENT_ID) + UTM の保持
// GA4 の測定IDが未設定でもエラーにはならず、イベントは dataLayer に積まれるだけです。

const GA_ID = process.env.REACT_APP_GA_MEASUREMENT_ID || "G-0GZ2P3Q0WB";

// 自分たちでの表示確認をGA4の数字に入れないための仕組み。
// https://diet-diagnostic.vercel.app/?check=1 のように開くと、
// そのタブ（セッション）ではGA4へ何も送らない。
function isInternalCheck() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("check") === "1" || params.get("internal") === "1") {
      sessionStorage.setItem("lp_internal_check", "1");
      return true;
    }
    return sessionStorage.getItem("lp_internal_check") === "1";
  } catch (e) {
    return false;
  }
}

function captureUtm() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => {
      const v = params.get(k);
      if (v) utm[k] = v;
    });
    if (Object.keys(utm).length > 0) {
      sessionStorage.setItem("lp_utm", JSON.stringify(utm));
      return utm;
    }
    const saved = sessionStorage.getItem("lp_utm");
    return saved ? JSON.parse(saved) : {};
  } catch (e) {
    return {};
  }
}

let utmCache = null;
function getUtm() {
  if (!utmCache) utmCache = captureUtm();
  return utmCache;
}

export function initAnalytics() {
  if (isInternalCheck()) return;
  getUtm();
  if (!GA_ID || typeof window === "undefined") return;
  if (window.__gaInitialized) return;
  window.__gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });
}

export function track(eventName, params = {}) {
  if (isInternalCheck()) return;
  const payload = { ...getUtm(), ...params };
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...payload });
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }
    // Vercel Web Analytics が有効な場合も同じイベントを送る
    if (typeof window.va === "function") {
      window.va("event", { name: eventName, data: payload });
    }
  } catch (e) {
    // 計測の失敗で診断を止めない
  }
}
