/*!
 * Aviso de cookies (LGPD / RGPD) + Google Tag Manager (ou Google Analytics 4 direto).
 * O GTM/GA só é carregado depois do "Aceitar"; quem recusa não recebe o script nem cookies do Google.
 * A escolha fica no localStorage ("cookie-consent") e pode ser revista por qualquer elemento
 * com o atributo data-cookie-prefs (ex.: link "Preferências de cookies" no rodapé).
 *
 * Uso: <script src="/js/cookie-consent.js" defer data-gtm="GTM-XXXX" data-lang="pt-BR"
 *        data-bg="#fff" data-text="#111" data-accent="#0a5" data-accent-text="#fff"></script>
 * data-gtm carrega o container do Google Tag Manager (o GA4 é configurado dentro dele);
 * data-ga (sem data-gtm) carrega o GA4 direto pelo gtag.js.
 * Eventos enviados antes do aceite (ex.: dataLayer.push({event: "lead_form"})) ficam na fila
 * do dataLayer e o GTM os processa quando carregar.
 */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me) return;
  var cfg = me.dataset;
  var GA = cfg.ga;
  var GTM = cfg.gtm;
  var KEY = "cookie-consent";
  var T = cfg.lang === "pt-PT"
    ? {
        text: "Utilizamos cookies do Google Analytics para perceber como o site é utilizado e melhorá-lo. Só são ativados se aceitar.",
        accept: "Aceitar", reject: "Recusar", region: "Aviso de cookies"
      }
    : {
        text: "Usamos cookies do Google Analytics para entender como o site é usado e melhorá-lo. Eles só são ativados se você aceitar.",
        accept: "Aceitar", reject: "Recusar", region: "Aviso de cookies"
      };

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      return v === "granted" || v === "denied" ? v : null;
    } catch (e) {
      return null;
    }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function loadTags() {
    if ((!GTM && !GA) || window.__ccTagsLoaded) return;
    window.__ccTagsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    // Consentimento só para estatísticas; publicidade fica negada.
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    var s = document.createElement("script");
    s.async = true;
    if (GTM) {
      window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM);
    } else {
      window.gtag("js", new Date());
      window.gtag("config", GA);
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA);
    }
    document.head.appendChild(s);
  }

  /** Apaga os cookies do Google Analytics no domínio atual e no domínio raiz. */
  function clearGoogleCookies() {
    var root = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat)/.test(name)) return;
      ["", "; domain=" + root, "; domain=." + root].forEach(function (d) {
        document.cookie = name + "=; Max-Age=0; path=/" + d;
      });
    });
  }

  var css =
    ".cc-banner{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:440px;" +
    "display:flex;flex-direction:column;gap:14px;padding:18px 20px;border-radius:" + (cfg.radius || "14px") + ";" +
    "background:" + (cfg.bg || "#fff") + ";color:" + (cfg.text || "#1a1a1a") + ";" +
    "box-shadow:0 18px 50px -12px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06);font:inherit;font-size:.92rem;line-height:1.5;" +
    "transform:translateY(12px);opacity:0;transition:opacity .3s ease,transform .3s ease}" +
    ".cc-banner.cc-in{transform:none;opacity:1}" +
    ".cc-banner p{margin:0}" +
    ".cc-actions{display:flex;gap:8px}" +
    ".cc-btn{flex:1;padding:10px 16px;border-radius:999px;font:inherit;font-weight:600;font-size:.88rem;cursor:pointer;" +
    "border:1px solid currentColor;background:transparent;color:inherit;letter-spacing:.02em}" +
    ".cc-accept{background:" + (cfg.accent || "#0b6e4f") + ";border-color:" + (cfg.accent || "#0b6e4f") + ";color:" + (cfg.accentText || "#fff") + "}" +
    ".cc-btn:focus-visible{outline:2px solid " + (cfg.accent || "#0b6e4f") + ";outline-offset:2px}" +
    "@media (min-width:640px){.cc-banner{right:auto}}" +
    "@media (prefers-reduced-motion:reduce){.cc-banner{transition:none}}" +
    "@media print{.cc-banner{display:none}}";

  var banner = null;
  function hide() {
    if (!banner) return;
    banner.remove();
    banner = null;
  }
  function show() {
    if (banner) return;
    if (!document.getElementById("cc-style")) {
      var st = document.createElement("style");
      st.id = "cc-style";
      st.textContent = css;
      document.head.appendChild(st);
    }
    banner = document.createElement("div");
    banner.className = "cc-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", T.region);
    var p = document.createElement("p");
    p.textContent = T.text;
    var actions = document.createElement("div");
    actions.className = "cc-actions";
    [["denied", T.reject, "cc-btn cc-reject"], ["granted", T.accept, "cc-btn cc-accept"]].forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = b[2];
      btn.textContent = b[1];
      btn.addEventListener("click", function () { decide(b[0]); });
      actions.appendChild(btn);
    });
    banner.appendChild(p);
    banner.appendChild(actions);
    document.body.appendChild(banner);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (banner) banner.classList.add("cc-in"); }); });
  }

  function decide(v) {
    var wasGranted = read() === "granted";
    save(v);
    hide();
    if (v === "granted") return loadTags();
    if (wasGranted) {
      // O GA já rodou nesta página: apaga os cookies e recarrega sem ele.
      clearGoogleCookies();
      location.reload();
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-cookie-prefs]");
    if (!t) return;
    e.preventDefault();
    show();
  });

  function init() {
    var c = read();
    if (c === "granted") loadTags();
    else if (c === null) setTimeout(show, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
