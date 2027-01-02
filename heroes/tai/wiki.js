"use strict";
(function () {
  var goc = window.WIKI.goc, gn = window.WIKI.gn, EN = document.documentElement.lang === "en", goi = function (q, o) { return Array.prototype.slice.call((o || document).querySelectorAll(q)); };
  function boDau(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim(); }
  function so(n) {      // như game: từ 100.000 rút gọn K, M, B, ba chữ số đầu, làm tròn xuống
    var a = Math.abs(n), u = a >= 1e9 ? [1e9, "B"] : a >= 1e6 ? [1e6, "M"] : [1e3, "K"], d = a >= u[0] * 100 ? 1 : a >= u[0] * 10 ? 10 : 100;
    if (a >= 1e5) return (n < 0 ? "-" : "") + String(Math.floor(Math.round(a) * d / u[0]) / d) + u[1];
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".");
  }
  function chu(vi, en) { return EN ? en : vi; }
  function nho(k, v) { try { localStorage[k] = v; } catch (e) { /* trình duyệt chặn lưu */ } }
  goi("[data-ngu]").forEach(function (a) { a.addEventListener("click", function () { nho("ngu", a.dataset.ngu); a.href = a.getAttribute("href").split("#")[0] + location.hash; }); });

  // Nền sáng tối
  var nut = document.getElementById("doi-nen");
  if (nut) nut.onclick = window.doiNen;
  var dang = document.querySelector("nav.muc .dang"); // màn hẹp: kéo thanh mục tới mục đang mở
  if (dang) dang.parentNode.scrollLeft = dang.offsetLeft - 60;

  // Điện thoại: bốn mục hay dùng nằm ở đáy, nút Thêm mở các mục còn lại; bộ lọc gập lại để thấy danh sách ngay.
  var day = document.querySelector("nav.muc");
  if (day && day.firstElementChild) {
    goi("a", day).forEach(function (a) { if (/(tuong|trang-bi|vat-pham|ai)\/index\.html$/.test(a.getAttribute("href"))) a.classList.add("chinh"); });
    var them = document.createElement("button"); them.type = "button"; them.className = "them"; them.textContent = chu("Thêm", "More"); them.setAttribute("aria-expanded", "false");
    them.onclick = function () { them.setAttribute("aria-expanded", day.classList.toggle("mo")); };
    day.firstElementChild.appendChild(them); day.classList.add("day");
    document.addEventListener("click", function (e) { if (!day.contains(e.target) && day.classList.contains("mo")) them.click(); });
  }
  goi(".loc").forEach(function (l) {
    if (l.children.length < 4 || l.firstElementChild.tagName !== "LABEL") return;
    var g = document.createElement("button"); g.type = "button"; g.className = "nut-gap"; g.textContent = chu("Bộ lọc", "Filters");
    l.classList.add("gap", "dong"); g.setAttribute("aria-expanded", "false");
    g.onclick = function () { g.setAttribute("aria-expanded", !l.classList.toggle("dong")); };
    l.insertBefore(g, l.children[1]);
  });

  // Tìm kiếm: chỉ nạp tim.js khi người dùng chạm vào ô tìm. Dùng thẻ script vì fetch() không đọc được file://.
  var o = document.getElementById("tim"), hop = document.getElementById("ket-qua"), chon = -1, dangNap = false;
  function timKiem(q) {
    var tu = boDau(q).split(" ").filter(Boolean), ca = tu.join(" "), ra = [], ro = false;
    if (!tu.length || !window.TIM) return ra;
    for (var i = 0; i < window.TIM.length; i++) {
      var m = window.TIM[i], en = m[5] ? boDau(m[5]) : "", x = m[3] + (en ? "|" + en : ""), ten = x.split("|")[0], d = 0, ok = true, trung = 0;
      if (en && (" " + en).indexOf(" " + tu[0]) >= 0 && (" " + ten).indexOf(" " + tu[0]) < 0) ten = en; // khớp tên tiếng Anh thì chấm điểm theo tên đó
      for (var j = 0; j < tu.length; j++) {
        var p = x.indexOf(tu[j]);
        if (p < 0) { ok = false; break; }
        if ((" " + ten).indexOf(" " + tu[j]) >= 0) { d += 4; trung++; } else if (ten.indexOf(tu[j]) >= 0) d += 2;
      }
      if (!ok) continue;
      if (ten === ca) d += 50; else if (ten.indexOf(ca) === 0) d += 20; else if (ten.indexOf(ca) > 0) d += 10;
      if ((" " + ten + " ").indexOf(" " + ca + " ") >= 0) d += 14; // trọn từ đứng trên khớp nửa từ: "lửa" ra Nhẫn Lửa trước Luật
      if (/^(Tướng|Trang|Hướng|Tài)/.test(m[2])) d += 3; else if (m[6]) d -= 3;
      trung = trung === tu.length; ro = ro || trung; ra.push([d - ten.length / 100, m, trung]);
    }
    if (ro && tu.length > 1) ra = ra.filter(function (r) { return r[2]; }); // gõ nhiều chữ mà đã có tên khớp đủ thì bỏ các mục chỉ dính từ khoá
    return ra.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 40).map(function (r) { return r[1]; });
  }
  window.timKiem = timKiem;
  function dong() { hop.hidden = true; o.setAttribute("aria-expanded", "false"); }
  function ve() {
    var q = o.value; chon = -1; o.removeAttribute("aria-activedescendant"); hop.textContent = "";
    if (!boDau(q)) { dong(); return; }
    hop.hidden = false; o.setAttribute("aria-expanded", "true");
    var ds = window.TIM ? timKiem(q) : [];
    if (!ds.length) { var p = document.createElement("p"); p.textContent = window.TIM ? chu("Không thấy \"" + q + "\". Thử ít chữ hơn.", "Nothing found for \"" + q + "\". Try fewer words.") : chu("Đang nạp danh sách...", "Loading the index..."); hop.appendChild(p);
      if (window.TIM) [["tuong/index.html", "Danh sách tướng", "All heroes"], ["vat-pham/index.html", "Danh sách vật phẩm", "All items"], ["che-do/index.html", "Chế độ chơi", "Game modes"]].forEach(function (x) {
        var a = document.createElement("a"); a.href = gn + x[0]; a.id = "kq" + hop.children.length; a.setAttribute("role", "option"); a.textContent = chu(x[1], x[2]); hop.appendChild(a); });
      return; }
    ds.forEach(function (m) {
      var a = document.createElement("a"), t = document.createElement("span"), l = document.createElement("small");
      a.href = gn + m[1]; a.setAttribute("role", "option"); t.textContent = EN && m[5] || m[0]; if (m[4] >= 0) t.className = "q q" + Math.min(m[4], 6); l.textContent = EN && window.LOAI[m[2]] || m[2];
      if (m[6]) l.textContent += " - " + (EN ? m[7] : m[6]);
      if (m[5]) { var k = document.createElement("i"); k.textContent = " " + (EN ? m[0] : m[5]); t.appendChild(k); }
      a.id = "kq" + hop.children.length; a.append(t, l); hop.appendChild(a);
    });
  }
  function nap() {
    if (window.TIM || dangNap) return; dangNap = true;
    var s = document.createElement("script"); s.src = goc + "tai/tim.js"; s.onload = ve; document.head.appendChild(s);
  }
  o.addEventListener("focus", function () { nap(); ve(); });
  o.addEventListener("input", function () { nap(); ve(); });
  o.addEventListener("keydown", function (e) {
    var a = goi("a", hop);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!a.length) return; e.preventDefault(); chon = (chon + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length;
      a.forEach(function (x, i) { x.setAttribute("aria-selected", i === chon); }); o.setAttribute("aria-activedescendant", a[chon].id); a[chon].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && a.length) a[Math.max(chon, 0)].click();
    else if (e.key === "Escape") { dong(); o.blur(); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".o-tim,[data-mo-tim]") || e.target.closest("#ket-qua a")) dong(); });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "/" && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) || (e.key === "k" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); o.focus(); o.select(); }
  });

  // Lọc danh sách; giữ lựa chọn trong địa chỉ để bấm Quay lại không mất.
  goi(".loc[data-dich]").forEach(function (f) {
    var luoi = document.getElementById(f.dataset.dich), the = Array.prototype.slice.call(luoi.children), dem = f.querySelector("output");
    var oChu = f.querySelector("[data-chu]"), xep = f.querySelector("[data-xep]"), loc = goi("[data-loc]", f), xoa = f.querySelector(".xoa");
    the.forEach(function (t, i) { t._i = i; });
    // Một bộ lọc là ô chọn (một giá trị) hoặc nhóm nút (nhiều giá trị, đúng một là được).
    function gia(s) { return s.tagName === "SELECT" ? (s.value ? [s.value] : []) : goi("[aria-pressed=true]", s).map(function (b) { return b.value; }); }
    function dat(s, v) { if (s.tagName === "SELECT") s.value = v[0] || ""; else goi("button", s).forEach(function (b) { b.setAttribute("aria-pressed", v.indexOf(b.value) >= 0); }); }
    var cu = new URLSearchParams(location.hash.slice(1));
    if (cu.has("chu")) oChu.value = cu.get("chu");
    loc.forEach(function (s) { if (cu.has(s.dataset.loc)) dat(s, cu.get(s.dataset.loc).split(",")); });
    if (xep && cu.has("xep")) xep.value = cu.get("xep");
    function chay() {
      var q = boDau(oChu.value), n = 0, h = new URLSearchParams(), chon = loc.map(gia);
      the.forEach(function (t) {
        var ok = !q || t.dataset.ten.indexOf(q) >= 0;
        for (var i = 0; ok && i < loc.length; i++) if (chon[i].length) { var co = " " + t.dataset[loc[i].dataset.loc] + " "; ok = chon[i].some(function (v) { return co.indexOf(" " + v + " ") >= 0; }); }
        t.hidden = !ok; if (ok) n++;
      });
      if (xep && xep.value !== f._xep) { var k = f._xep = xep.value; the.slice().sort(function (a, b) { return k ? b.dataset[k] - a.dataset[k] || a._i - b._i : a._i - b._i; }).forEach(function (t) { luoi.appendChild(t); }); }
      dem.className = n ? "" : "het"; dem.textContent = n ? n + chu(" kết quả", n === 1 ? " result" : " results") : chu("Không có kết quả, bỏ bớt bộ lọc", "No results, remove a filter");
      if (q) h.set("chu", oChu.value); loc.forEach(function (s, i) { if (chon[i].length) h.set(s.dataset.loc, chon[i].join(",")); });
      if (xep && xep.value) h.set("xep", xep.value);
      if (xoa) xoa.hidden = !h.toString();
      try { history.replaceState(null, "", h.toString() ? "#" + h : location.pathname); } catch (e) { /* file:// ở vài trình duyệt không cho đổi địa chỉ */ }
    }
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b === xoa) { oChu.value = ""; loc.forEach(function (s) { dat(s, []); }); if (xep) xep.value = ""; }
      else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      chay();
    });
    f.addEventListener("input", chay); f._xep = ""; chay();
  });

  // Mô phỏng chỉ số: cùng thứ tự phép tính với main/growth.lua (five, stats, skill_rate) để làm tròn ra đúng số của game.
  var T = window.TINH, TENHE = ["lv", "evo", "cs", "se", "el", "rf", "kn"];
  function bac(t, n) { return n ? t[Math.min(n, t.length) - 1] : null; }
  function kyNang(d, v) { // giai đang dùng của ba kỹ năng đầu: cột skill của bảng tiến hóa, không có thì theo mốc ghi trong giai
    var r = (T.evo[d.e] || [])[v.evo];
    return d.s.slice(0, 3).map(function (k, i) {
      if (!k) return null;
      var g = k[2], c = r && r.s ? r.s[i] : null, t = 1;
      if (c != null) return { ten: k, t: Math.max(1, Math.min(c, g.length)), khoa: c === 0 };
      for (var j = 1; j < g.length; j++) { if (g[j][3] && v.evo < g[j][3]) break; t = j + 1; }
      return { ten: k, t: t, khoa: g[0][3] > 0 && v.evo < g[0][3] };
    });
  }
  function tinhChiSo(d, v) {
    var r = (T.evo[d.e] || [])[v.evo], add = r && r.a[d.r] || [0, 0, 0, 0, 0], all = r ? r.l : 0, cs = bac(T.cs, v.cs), hp = cs ? cs.h : 0;
    var se = d.k == null ? null : bac(T.se[d.k], v.se), el = d.l ? bac(d.l, v.el) : null, rf = bac(T.rf, v.rf), tong = 0, he = 1;
    var ra = d.b.map(function (g, i) {
      var s = se ? se.a[i] : 0, e = el ? el.a[i] : 0, x = Math.floor((g + add[i] + s + d.g[i] * (v.lv - 1)) * (1 + all + (i === 0 ? hp : 0)) + (rf ? rf.a[i] : 0) + 0.5) + Math.floor(e + s - s + 0.5);
      tong += Math.floor(x * T.w[i] + 1e-6); return x;
    });
    kyNang(d, v).forEach(function (k) { if (k && !k.khoa) { var q = T.sk[k.ten[2][k.t - 1][0]]; if (q) he += q * 7 / 600 * (Math.min(v.kn, 50) + 18) / 19; } });
    ra.push(Math.floor(tong * he + (el ? Math.floor(el.x + 0.5) : 0) + 1e-6));
    return ra;
  }
  // Thẻ tiến hóa nhận ở bậc đang đứng n (growth.lua evo_accepts): [nhận thẻ cùng tướng, các thẻ Vạn Năng]
  function theTienHoa(q, n) {
    if (n < 23) return [true, q <= 3 ? (n < 4 ? ["50", "51"] : ["51"]) : q === 4 ? [n < 4 ? "51" : "52"] : []];
    if (n < 30) return [true, q >= 4 ? ["53"] : []];
    return [false, q >= 4 ? [n < 40 ? "53" : n < 50 ? "54" : "55"] : []];
  }
  // Tổng nguyên liệu và điều kiện để lên tới mức v
  function canCo(d, v, ma) {
    var c = {}, the = {}, x = 0, lv = 1, nc = 1, thieu = [], i, tl = T.tl[d.q] || 1, chinh = "hero:" + (d.o || ma);
    function cong(ds) { (ds || []).forEach(function (m) { var k = m[0] === "@" ? chinh : m[0]; c[k] = (c[k] || 0) + m[1]; }); }
    for (i = 1; i < v.lv; i++) x += Math.floor(T.exp[i - 1] * tl + 0.5);
    for (i = 1; i <= v.evo; i++) { var r = T.evo[d.e][i], k = theTienHoa(d.q, i - 1); lv = Math.max(lv, r.n); nc = Math.max(nc, r.p); cong([["food:", d.f]]); k = k.join("|"); the[k] = (the[k] || 0) + r.c; }
    for (i = 0; i < v.cs; i++) { cong(d.c[i]); lv = Math.max(lv, T.cs[i].n); }
    for (i = 0; i < v.se; i++) cong(T.se[d.k][i].m);
    for (i = 0; i < v.el; i++) { cong(d.l[i].m); cong([["food:", d.l[i].f]]); }
    for (i = 0; i < v.rf; i++) { cong(T.rf[i].m); cong([["food:", T.rf[i].f]]); lv = Math.max(lv, T.rf[i].n); }
    if (v.lv < lv) thieu.push(chu("tướng cấp " + lv, "hero level " + lv));
    if (v.se && v.evo < T.se0) thieu.push(chu("Tiến hóa +" + T.se0, "Evolution +" + T.se0));
    return { mon: c, the: the, exp: x, thieu: thieu, chu: Math.max(nc, v.lv - T.over) };
  }
  window.moPhong = { tinh: tinhChiSo, can: canCo, kyNang: kyNang, the: theTienHoa };
  function tao(t, lop, c) { var e = document.createElement(t); if (lop) e.className = lop; if (c != null) e.textContent = c; return e; }
  function tt(a, b) { return EN ? b : a; }
  function hinh(tep, rong, lop) { var i = tao("img", lop); i.src = goc + "anh/" + tep; i.alt = ""; if (rong) i.width = i.height = rong; return i; }
  function mon(k, n) { // một món nguyên liệu, có hình và liên kết
    var x = T.vat[k], li = tao("li"), a = tao(x[2] ? "a" : "span", "vat"); if (x[2]) a.href = gn + x[2];
    if (x[3]) a.appendChild(hinh(x[3], 36, "b" + x[4])); a.appendChild(document.createTextNode(tt(x[0], x[1]) + " x" + so(n))); li.appendChild(a); return li;
  }
  function pt(n) { return (EN ? String(Math.round(n * 10) / 10) : String(Math.round(n * 10) / 10).replace(".", ",")) + "%"; }
  function kepMuc(v, x) { var r = {}; TENHE.forEach(function (h) { r[h] = Math.min(v[h], x[h] == null ? v[h] : x[h]); }); return r; }
  // Các thanh kéo: ô số, thanh và nút mốc luôn cùng giá trị. doi(v) chạy mỗi khi đổi.
  function thanhKeo(m, x, doi) { // x: mức cao nhất của từng hệ (thiếu thì lấy mức chung)
    var o = {}, v = {}, mac = {}, max = {}, hop = m.querySelector(".mp-keo");
    T.ht.forEach(function (h) {
      var tren = x[h[0]] == null ? h[5] : x[h[0]], k = tao("div", "keo"), l = tao("label", "", tt(h[1], h[2])), r = tao("input"), n = tao("input"), c = tao("div", "moc-nhanh"), i, moc = h[6].filter(function (y) { return y <= tren; });
      if (tren <= h[3]) return;
      if (!moc.length) for (i = 0; i <= tren; i++) moc.push(i);
      if (moc[moc.length - 1] !== tren) moc.push(tren);
      k.dataset.he = h[0]; l.htmlFor = r.id = "mp-" + h[0]; r.type = "range"; n.type = "number"; n.setAttribute("aria-label", tt(h[1], h[2])); n.inputMode = "numeric";
      [r, n].forEach(function (y) { y.name = h[0]; y.min = h[3]; y.max = tren; y.defaultValue = y.value = h[4]; });
      moc.forEach(function (y) { var b = tao("button", "", (h[0] === "evo" && y ? "+" : "") + y); b.type = "button"; b.value = y; c.appendChild(b); });
      k.append(l, r, n, c); hop.appendChild(k);
    });
    goi(".keo", m).forEach(function (k) {
      var h = k.dataset.he, r = k.querySelector("[type=range]"); o[h] = k; mac[h] = +r.defaultValue; max[h] = +r.max;
    });
    TENHE.forEach(function (h) { if (!(h in o)) mac[h] = max[h] = h === "lv" || h === "kn" ? 1 : 0; v[h] = mac[h]; });
    function dat(moi) {
      TENHE.forEach(function (h) {
        if (moi[h] == null || isNaN(moi[h])) return; if (!o[h]) return;
        var r = o[h].querySelector("[type=range]"), n = o[h].querySelector("[type=number]"); v[h] = Math.max(+r.min, Math.min(+r.max, Math.floor(+moi[h]) || +r.min)); r.value = v[h];
        if (document.activeElement !== n) n.value = v[h];
        r.style.setProperty("--di", (v[h] - r.min) / (r.max - r.min) * 100 + "%");
        goi("button", o[h]).forEach(function (b) { b.setAttribute("aria-pressed", +b.value === v[h]); });
      });
      doi(v);
    }
    m.addEventListener("input", function (e) { var k = {}; k[e.target.name] = e.target.value; dat(k); });
    m.addEventListener("focusout", function (e) { if (e.target.type === "number") e.target.value = v[e.target.name]; });
    m.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.dat) dat(b.dataset.dat === "max" ? max : mac); else if (b.closest(".keo")) { var k = {}; k[b.closest(".keo").dataset.he] = b.value; dat(k); }
    });
    return { dat: dat, v: v, mac: mac, max: max };
  }
  function dongKN(d, v) {
    return kyNang(d, v).filter(Boolean).map(function (k) {
      var g = k.ten[2], x = g[k.t - 1], li = tao("li", k.khoa ? "khoa" : ""), sau = g.filter(function (y) { return y[3] > v.evo; })[0];
      li.appendChild(tao("b", "", tt(k.ten[0], k.ten[1])));
      li.appendChild(tao("span", "", k.khoa ? chu("chưa mở", "locked") : chu("giai ", "tier ") + k.t + "/" + g.length + ", " + pt(x[1] + x[2] * v.kn)));
      if (sau) li.appendChild(tao("small", "", chu(k.khoa ? "mở ở +" : "giai sau ở +", k.khoa ? "unlocks at +" : "next tier at +") + sau[3])); return li;
    });
  }
  goi(".mo-phong[data-mp]").forEach(function (m) {
    var ma = m.dataset.mp, d = T && T.h[ma]; if (!d) return;
    T.ic.forEach(function (t, i) { var e = tao("div"), b = tao("div", "thanh"); e.dataset.so = i; b.appendChild(tao("i")); e.append(hinh(t, 0, "bt"), tao("span", "", (EN ? T.en : T.ten)[i]), tao("b"), b); m.querySelector(".mp-so").appendChild(e); });
    var o = goi("[data-so]", m), kn = m.querySelector(".mp-kn"), ds = m.querySelector(".mp-can"), cap = m.querySelector(".mp-can-cap"), ss = m.querySelector("[data-so-sanh]"), tran;
    var k = thanhKeo(m, d.x, function (v) {
      var x = tinhChiSo(d, v), c = canCo(d, v, ma);
      o.forEach(function (e, i) { e.querySelector("b").textContent = so(x[i]); e.querySelector("i").style.width = Math.max(1, x[i] / tran[i] * 100) + "%"; });
      kn.replaceChildren.apply(kn, dongKN(d, v)); ds.textContent = "";
      cap.textContent = chu("Cần ", "Needs ") + so(c.exp) + chu(" EXP tướng", " hero EXP") + (c.chu > 1 ? chu(", nhân vật chính cấp ", ", main character level ") + c.chu : "") + "." + (c.thieu.length ? chu(" Mức đang chọn còn thiếu: ", " This setup still requires: ") + c.thieu.join(", ") + "." : "");
      cap.classList.toggle("thieu", c.thieu.length > 0);
      Object.keys(c.the).forEach(function (t) {
        var p = t.split("|"), w = p[1] ? p[1].split(",") : [], li;
        if (p[0] === "true") { li = mon("hero:" + (d.o || ma), c.the[t]); li.appendChild(tao("small", "", w.length ? chu(" hoặc ", " or ") + w.map(function (i) { return tt(T.vat["ucard:" + i][0], T.vat["ucard:" + i][1]); }).join(chu(" hoặc ", " or ")) : "")); }
        else if (w.length) li = mon("ucard:" + w[0], c.the[t]);
        else { li = tao("li", "", chu("Thẻ tiến hóa x", "Evolution cards x") + so(c.the[t]) + chu(" (game chưa có thẻ nào dùng được ở bậc này)", " (no card in the game works at this step)")); }
        ds.appendChild(li);
      });
      Object.keys(c.mon).forEach(function (i) { ds.appendChild(mon(i, c.mon[i])); });
      if (!ds.children.length) ds.appendChild(tao("li", "", chu("Chưa tốn nguyên liệu nào.", "No materials needed yet.")));
      if (ss) ss.href = gn + "so-sanh.html#" + diaChi([ma], v);
    });
    tran = tinhChiSo(d, k.max); k.dat(k.mac);
  });
  function diaChi(t, v) { return "t=" + t.join(",") + TENHE.map(function (h) { return "&" + h + "=" + v[h]; }).join(""); }

  // Bảng dài dựng khi mở khối gấp, vì mọi tướng dùng chung vài bảng trong tinh.js.
  function bang(cot, hang, lop) { // ô là chữ hoặc phần tử
    var b = tao("table", "gon " + lop), h = tao("tr"), tb = tao("tbody"), w = tao("div", "cuon");
    cot.forEach(function (x) { h.appendChild(tao("th", "", x)); }); b.appendChild(tao("thead")).appendChild(h); b.appendChild(tb); w.appendChild(b);
    hang.forEach(function (r) { var tr = tao("tr"); r.forEach(function (x) { var td = tao("td"); td.append(x); tr.appendChild(td); }); tb.appendChild(tr); }); return w;
  }
  var T_CS = [["HP", "Vật công", "Ma công", "Phòng ngự", "Tốc độ"], ["HP", "P.ATK", "M.ATK", "DEF", "Speed"]];
  function khiMo(q, ve) { goi(q).forEach(function (e) { var k = e.closest("details"), xong = false; k.addEventListener("toggle", function () { if (!xong && k.open && (T || window.TRAN)) { xong = true; ve(e); } }); }); }
  khiMo("[data-bang-giai]", function (e) {
    var p = e.dataset.bangGiai.split(":"), g = T.h[p[0]].s[p[1]], cm = g[2][g[2].length - 1][6];
    e.appendChild(bang(chu("Giai|Phẩm|Cần tiến hóa|Hệ số Lv1|Hệ số Lv" + cm + "|Tỉ lệ tung|Hồi chiêu", "Tier|Quality|Evolution|Multiplier Lv1|Multiplier Lv" + cm + "|Trigger chance|Cooldown").split("|"), g[2].map(function (x, i) {
      var q = T.pham[Math.min(Math.max(x[0], 0), 6)], c = tao("span", "q q" + Math.min(Math.max(x[0], 0), 6), tt(q[0], q[1])); return [String(i + 1), c, x[3] ? "+" + x[3] : "-", pt(x[1] + x[2]), pt(x[1] + x[2] * x[6]), pt(x[4]), x[5] + chu(" hiệp", " rounds")]; }), "s3 s4 s5 s6"));
  });
  khiMo("[data-tran]", function (e) { // [trùm, lực chiến, EXP người chơi, EXP tướng, [[quân, số lượng]]] cho từng trận
    var D = window.TRAN, u = tao("ul", "tran"), co = [];
    D.m[e.dataset.tran].forEach(function (f, i) {
      var li = tao("li"), b = tao("b", "", chu("Trận ", "Battle ") + (i + 1)), ds = tao("ul", "ds-vat"), dl = tao("dl", "thong-so");
      if (f[0]) b.append(" ", tao("small", "", chu("trùm", "boss")));
      f[4].forEach(function (x) {
        var q = D.q[x[0]], l = tao("li"), a = tao(q[2] ? "a" : "span", "vat"), t = tao("span", "", tt(q[0], q[1]) + " "); if (q[2]) a.href = gn + q[2];
        a.append(q[3] ? hinh(q[3], 36, "b0" + (q[5] ? " trum" : "")) : tao("span", "khong-anh b0")); t.appendChild(tao("small", "", "Lv" + q[4] + (x[1] > 1 ? " x" + x[1] : ""))); a.appendChild(t); l.appendChild(a); ds.appendChild(l);
        if (co.indexOf(x[0]) < 0) co.push(x[0]);
      });
      [["Lực chiến địch", "Enemy Power", f[1]], ["EXP người chơi", "Player EXP", f[2]], ["EXP tướng", "Hero EXP", f[3]]].forEach(function (x) { var h = tao("div"); h.append(tao("dt", "", tt(x[0], x[1])), tao("dd", "", so(x[2]))); dl.appendChild(h); });
      li.append(b, ds, dl); u.appendChild(li);
    });
    var g = tao("details"), w = tao("div", "trong"); g.append(tao("summary", "", chu("Chỉ số từng quân", "Enemy stats")), w);
    w.appendChild(bang([chu("Quân", "Enemy")].concat((EN ? T_CS[1] : T_CS[0])), co.map(function (i) { var q = D.q[i]; return [tt(q[0], q[1]) + " Lv" + q[4]].concat(q.slice(6).map(so)); }), "s1 s2 s3 s4 s5"));
    e.append(u, g);
  });
  khiMo("[data-bang-se]", function (e) {
    var ma = e.dataset.bangSe, d = T.h[ma], cu = [0, 0, 0, 0, 0];
    e.querySelector(".trong").appendChild(bang(chu("Bậc|Thẻ đặt vào 4 ô|Cộng thêm ở bậc này", "Step|Cards for the 4 slots|Added at this step").split("|"), T.se[d.k].map(function (x, i) {
      var u = tao("ul", "ds-vat"); x.m.forEach(function (m) { u.appendChild(mon(m[0] === "@" ? "hero:" + (d.o || ma) : m[0], m[1])); });
      var c = x.a.map(function (n, j) { return (EN ? T.en : T.ten)[j] + " +" + so(n - cu[j]); }).join(", "); cu = x.a; return [String(i + 1), u, c]; }), ""));
  });
  goi("[data-bang-evo]").forEach(function (e) {
    e.addEventListener("toggle", function () {
      var d = T && T.h[e.dataset.bangEvo], hop = e.querySelector(".trong"); if (!d || hop.firstChild) return;
      var b = tao("table", "gon s1 s2 s3 s4 s5 s6 s7 s8"), h = tao("tr"), th = b.appendChild(tao("thead")), tb = b.appendChild(tao("tbody")), tong = 0, w = tao("div", "cuon");
      chu("Bậc|Cấp cần|Thẻ|Cộng dồn", "Step|Level|Cards|Total").split("|").concat((EN ? T.en : T.ten).slice(0, 5), chu("Mọi chỉ số|Kỹ năng", "All stats|Skills").split("|")).forEach(function (x) { h.appendChild(tao("th", "", x)); }); th.appendChild(h);
      T.evo[d.e].forEach(function (r, i, ds) {
        if (!i) return; tong += r.c; var tr = tao("tr"), cu = ds[i - 1].s || [], mo = (r.s || []).map(function (x, j) { return x === cu[j] ? "" : chu("kỹ năng ", "skill ") + (j + 1) + (cu[j] ? chu(" lên giai ", " to tier ") + x : chu(" mở", " unlocks")); }).filter(Boolean);
        ["+" + i, r.n || "-", r.c, tong].concat((r.a[d.r] || []).map(so), "+" + pt(r.l * 100), mo.join(", ")).forEach(function (x) { tr.appendChild(tao("td", "", x)); }); tb.appendChild(tr);
      });
      w.appendChild(b); hop.appendChild(w);
    });
  });

  // So sánh hai, ba tướng; lựa chọn và mức nằm trong địa chỉ sau dấu #.
  var khungSS = document.querySelector(".so-sanh");
  if (khungSS && T) (function () {
    var nhan = {}, ten = {}, ds = document.getElementById("ds-tuong"), oChon = goi("[data-chon]", khungSS), bangSS = khungSS.querySelector(".ss-bang"), chon = [], bao = khungSS.querySelector("output"), k;
    Object.keys(T.h).forEach(function (ma) {
      var h = T.h[ma], n = tt(h.v, h.en) + (h.v !== h.en ? " (" + tt(h.en, h.v) + ")" : ""); if (nhan[n]) n += " " + ma; nhan[n] = ma; ten[ma] = n;
      var p = tao("option"); p.value = n; ds.appendChild(p);
    });
    function doan(q) { if (nhan[q]) return nhan[q]; q = boDau(q); if (!q) return ""; var n = Object.keys(nhan), i; for (i = 0; i < n.length; i++) if (boDau(n[i]).indexOf(q) === 0) return nhan[n[i]]; for (i = 0; i < n.length; i++) if (boDau(n[i]).indexOf(q) >= 0) return nhan[n[i]]; return null; }
    function ve(v) {
      var co = chon.filter(function (m) { return T.h[m]; }), so_ = co.map(function (m) { return tinhChiSo(T.h[m], kepMuc(v, T.h[m].x)); }), b = tao("div", "ss-cot n" + co.length);
      bangSS.textContent = "";
      if (!co.length) { bangSS.appendChild(tao("p", "", chu("Chưa chọn tướng nào.", "No hero selected."))); return; }
      co.forEach(function (m, j) {
        var h = T.h[m], c = tao("section", "tam b" + Math.min(h.q, 6)), a = tao("a", "ss-ten"), dl = tao("div", "the"); a.href = gn + h.u; a.appendChild(hinh(h.m || h.i, 0, "ss-hinh")); a.appendChild(tao("h2", "", tt(h.v, h.en))); c.appendChild(a);
        [T.pham[h.q]].concat(h.h.map(function (x) { return T.he[x]; }), [T.nghe[h.n]]).forEach(function (x) { if (x) dl.appendChild(tao("span", "", tt(x[0], x[1]))); }); c.appendChild(dl);
        so_[j].forEach(function (x, i) {
          var cao = Math.max.apply(null, so_.map(function (y) { return y[i]; })), bang = so_.every(function (y) { return y[i] === cao; }), r = tao("div", "ss-so" + (x === cao && !bang ? " nhat" : "")), t = tao("div", "thanh"), w = tao("i");
          w.style.width = Math.max(1, x / cao * 100) + "%"; t.appendChild(w); r.appendChild(tao("span", "", (EN ? T.en : T.ten)[i])); r.appendChild(tao("b", "", so(x))); r.appendChild(t);
          r.appendChild(tao("small", "", x === cao ? (co.length < 2 ? "" : bang ? chu("bằng nhau", "equal") : chu("cao nhất", "highest")) : "-" + pt((1 - x / cao) * 100))); c.appendChild(r);
        });
        [[chu("Bạo Kích", "Crit"), 0], [chu("Chính Xác", "Accuracy"), 1], [chu("Né Tránh", "Dodge"), 2]].forEach(function (x) { var r = tao("div", "ss-so"); r.appendChild(tao("span", "", x[0])); r.appendChild(tao("b", "", pt(h.t[x[1]]))); c.appendChild(r); });
        var muc = kepMuc(v, h.x), u = tao("ul", "mp-kn"); c.appendChild(tao("h3", "", chu("Kỹ năng lúc này", "Skills at this level"))); dongKN(h, muc).forEach(function (l) { u.appendChild(l); }); c.appendChild(u);
        var het = [["evo", "Tiến hóa", "Evolution"], ["cs", "Chuyển sinh", "Rebirth"], ["se", "Siêu tiến hóa", "Super Evolution"], ["el", "Đột phá", "Breakthrough"]].filter(function (x) { return muc[x[0]] < v[x[0]]; }).map(function (x) { return tt(x[1], x[2]) + " " + muc[x[0]]; });
        if (h.o) c.appendChild(tao("p", "ss-het", (h.b.join() === T.h[h.o].b.join() && h.g.join() === T.h[h.o].g.join() ? chu("Chỉ số gốc giống hệt tướng gốc, khác nhau ở kỹ năng. ", "Same base stats as the original hero; the skills differ. ") : "") + chu("Khi chuyển, dạng này được cộng thêm " + pt(T.ct * 100) + " chỉ số của tướng gốc lúc đó. Số ở đây chưa gồm phần này.", "On reincarnation this form also gains " + pt(T.ct * 100) + " of the original hero's stats at that moment, which is not counted here.")));
        if (het.length) c.appendChild(tao("p", "ss-het", chu("Tướng này chỉ tới: ", "This hero stops at: ") + het.join(", ") + "."));
        b.appendChild(c);
      });
      bangSS.appendChild(b);
    }
    function luu(v) { try { history.replaceState(null, "", "#" + diaChi(chon.filter(Boolean), v)); } catch (e) { /* file:// ở vài trình duyệt không cho đổi địa chỉ */ } }
    k = thanhKeo(khungSS.querySelector(".ss-keo"), {}, function (v) { ve(v); luu(v); });
    function doc() {
      var p = new URLSearchParams(location.hash.slice(1)), v = Object.assign({}, k.mac); chon = (p.get("t") || "").split(",").filter(function (m) { return T.h[m]; }).slice(0, 3);
      TENHE.forEach(function (h) { if (p.has(h)) v[h] = p.get(h); }); oChon.forEach(function (o, i) { o.value = chon[i] ? ten[chon[i]] : ""; }); k.dat(v);
    }
    khungSS.addEventListener("change", function (e) {
      if (!e.target.dataset.chon) return; var m = doan(e.target.value); bao.textContent = m === null ? chu("Không có tướng này.", "No such hero.") : "";
      if (m === null) return; if (m) e.target.value = ten[m]; chon = oChon.map(function (o) { return nhan[o.value] || ""; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); k.dat(k.v);
    });
    oChon.forEach(function (o) { o.addEventListener("focus", function () { o.select(); }); });
    khungSS.querySelector("[data-chep]").onclick = function () {
      var o = tao("textarea"); o.value = location.href; document.body.appendChild(o); o.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* không chép được thì báo */ } o.remove();
      bao.textContent = ok ? chu("Đã chép.", "Copied.") : chu("Chép từ ô địa chỉ của trình duyệt.", "Copy it from the address bar.");
    };
    window.addEventListener("hashchange", doc); doc();
  })();

  // Mục lục dính: tô mục đang xem
  var dinh = document.querySelector(".muc-trong.dinh");
  if (dinh) (function () {
    var lk = {}, cd = document.querySelector(".dau").offsetHeight; document.documentElement.style.setProperty("--cao-dau", cd + "px"); document.documentElement.style.scrollPaddingTop = cd + dinh.offsetHeight + 12 + "px"; goi("a", dinh).forEach(function (a) { lk[a.getAttribute("href").slice(1)] = a; });
    var h = Object.keys(lk).map(function (i) { return document.getElementById(i); }).filter(Boolean), cho = 0;
    function to() {
      cho = 0; var moc = dinh.getBoundingClientRect().bottom + 24, nay = null; h.forEach(function (x) { var y = x.getBoundingClientRect(); if (y.top <= moc) nay = !nay || y.top >= nay.getBoundingClientRect().top ? x : nay; });
      Object.keys(lk).forEach(function (i) { if (nay && nay.id === i) { if (!lk[i].hasAttribute("aria-current")) { lk[i].setAttribute("aria-current", "true"); dinh.scrollLeft = lk[i].offsetLeft - dinh.clientWidth / 2 + lk[i].offsetWidth / 2; } } else lk[i].removeAttribute("aria-current"); });
    }
    window.addEventListener("scroll", function () { if (!cho) cho = requestAnimationFrame(to); }, { passive: true }); to();
  })();

  // Tới đúng mục nằm trong khối đang gấp
  function moMuc() { var e = location.hash.length > 1 && location.hash.indexOf("=") < 0 && document.getElementById(decodeURIComponent(location.hash.slice(1))); for (var x = e; x; x = x.parentElement) if (x.tagName === "DETAILS") x.open = true; if (e) e.scrollIntoView(); }
  window.addEventListener("hashchange", moMuc); moMuc();
})();
