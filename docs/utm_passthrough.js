(function () {
  'use strict';

  var TARGET_HOSTS = ['wix.com', 'whop.com', 'contra.com', 'apify.com'];
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var STORAGE_KEY = 'sv_utm_passthrough_v1';

  function isTargetHost(hostname) {
    var h = String(hostname || '').toLowerCase();
    for (var i = 0; i < TARGET_HOSTS.length; i++) {
      var d = TARGET_HOSTS[i];
      if (h === d || h.slice(-(d.length + 1)) === '.' + d) {
        return true;
      }
    }
    return false;
  }

  function readIncomingUtms() {
    var found = {};
    var hasIncoming = false;
    try {
      var params = new URLSearchParams(window.location.search || '');
      for (var i = 0; i < UTM_KEYS.length; i++) {
        var k = UTM_KEYS[i];
        var v = params.get(k);
        if (v) {
          found[k] = v;
          hasIncoming = true;
        }
      }
      if (hasIncoming) {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
        } catch (_e) {}
        return { utms: found, fromInbound: true };
      }
      try {
        var saved = window.sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          var parsed = JSON.parse(saved);
          if (parsed && parsed.utm_source) {
            return { utms: parsed, fromInbound: true };
          }
        }
      } catch (_e2) {}
    } catch (_e3) {}

    return {
      utms: {
        utm_source: 'signalvault_hub',
        utm_medium: 'web'
      },
      fromInbound: false
    };
  }

  function rewriteAnchor(anchor, ctx) {
    var rawHref = anchor.getAttribute('href');
    if (!rawHref || rawHref.charAt(0) === '#' || /^mailto:|^javascript:/i.test(rawHref)) {
      return;
    }
    var url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (_e) {
      return;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return;
    }
    if (!isTargetHost(url.hostname)) {
      return;
    }
    if (ctx.fromInbound) {
      for (var i = 0; i < UTM_KEYS.length; i++) {
        var key = UTM_KEYS[i];
        if (ctx.utms[key]) {
          url.searchParams.set(key, ctx.utms[key]);
        }
      }
    } else {
      if (!url.searchParams.get('utm_source')) {
        url.searchParams.set('utm_source', ctx.utms.utm_source);
      }
      if (!url.searchParams.get('utm_medium')) {
        url.searchParams.set('utm_medium', ctx.utms.utm_medium);
      }
    }
    anchor.setAttribute('href', url.toString());
  }

  function applyAll() {
    var ctx = readIncomingUtms();
    var anchors = document.querySelectorAll('a[href]');
    for (var i = 0; i < anchors.length; i++) {
      rewriteAnchor(anchors[i], ctx);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAll);
  } else {
    applyAll();
  }
})();
