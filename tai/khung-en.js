"use strict";
(function () {
  var a = document.documentElement, L = a.lang, d = a.dataset.d, sau = d.split("/").length - 1, gn = "../".repeat(sau), goc = gn + (L === "en" ? "../" : ""), kia = goc + (L === "en" ? "" : "en/") + d;
  function g(k) { try { return localStorage[k]; } catch (e) { return ""; } }
  window.WIKI = { goc: goc, gn: gn };
  var n = g("ngu"); if (n && n !== L) location.replace(kia + location.hash);
  function ve() {
    var s = g("nen") === "sang";
    a.dataset.nen = s ? "sang" : "toi";
    [["color-scheme", s ? "light" : "dark"], ["theme-color", s ? "#131c2a" : "#090d14"]].forEach(function (m) { var e = document.querySelector("meta[name=" + m[0] + "]"); if (e) e.content = m[1]; });
  }
  ve();
  window.doiNen = function () { var n = a.dataset.nen === "sang" ? "toi" : "sang"; try { localStorage.nen = n; } catch (e) { /* trình duyệt chặn lưu */ } ve(); if (a.dataset.nen !== n) a.dataset.nen = n; };
  addEventListener("pageshow", function (e) { if (e.persisted) ve(); }); addEventListener("storage", ve);     // quay lại trang cũ, hoặc đổi nền ở thẻ khác
  window.dauTrang = function () {
    var muc = d.split("/")[0], h = "<a class=nhay href=#noi-dung>Skip to content</a><header class=dau><div class=dau-trong><a class=ten href=@/index.html aria-label=Home>Superhero Assembly</a><!--tim--><div class=o-tim><input id=tim type=search placeholder=\"Search heroes, items, stages...\" aria-label=\"Search the wiki\" autocomplete=off role=combobox aria-expanded=false aria-controls=ket-qua><kbd title=\"Press / to search\">/</kbd><div id=ket-qua role=listbox aria-label=Results hidden></div></div><!--het--><div class=ngu translate=no><a href=@@ lang=vi data-ngu=vi title=\"Tiếng Việt\">VI</a><b aria-current=true lang=en>EN</b></div><button id=doi-nen type=button aria-label=\"Toggle light and dark theme\"></button></div></header><nav class=muc aria-label=Sections><div><a href=@/huong-dan/index.html>Guides</a><a href=@/tuong/index.html>Heroes</a><a href=@/trang-bi/index.html>Equipment</a><a href=@/suu-tam.html>Collection</a><a href=@/vat-pham/index.html>Items</a><a href=@/ai/index.html>Stages</a><a href=@/che-do/index.html>Game Modes</a><a href=@/bang/index.html>Data Tables</a><a href=https://discord.gg/hyspace target=_blank rel=noopener translate=no>Discord</a></div></nav>";
    if (d === "index.html") h = h.replace(/<!--tim-->[^]*<!--het-->/, "<span class=gian></span>");
    document.write(h.replace(/@@/g, kia).replace(/@\//g, gn).replace("href=" + gn + muc + (sau ? "/index.html" : ""), "aria-current=page class=dang $&"));
  };
})();
