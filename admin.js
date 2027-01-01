/* ==========================================================
   رفيف · admin.js
   كل كود لوحة الإدارة في ملف واحد: بوابة الشيفرة، تحرير القطع،
   المقاسات الافتراضية، النشر على GitHub، والنسخة الاحتياطية.
   مفيش أي مكتبة خارجية، ومفيش أي حاجة بتتبعت لأي سيرفر غير GitHub.
   ========================================================== */

(function () {
  "use strict";










/* ==========================================================
   الثوابت
   مفاتيح التخزين في المتصفح، ومدة الجلسة قبل ما تطلب الشيفرة تاني
   ========================================================== */

  var KEYS = {
    pass: "rafif.admin.pass",
    gh: "rafif.admin.gh",
    draft: "rafif.admin.draft",
    session: "rafif.admin.session",
    publish: "rafif.admin.publish"
  };

  var SESSION_HOURS = 12;

  var PBKDF2_ROUNDS = 150000;










/* ==========================================================
   أدوات صغيرة
   البحث عن عنصر، تنظيف النص، قراءة وكتابة في التخزين المحلي،
   نسخ الكائنات، والرسائل القصيرة
   ========================================================== */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function drop(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* لو التخزين مقفول في المتصفح، مفيش حاجة نقدر نعملها. */
    }
  }

  function toast(text, kind) {
    var box = $("#toasts");
    if (!box) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("data-kind", kind || "ok");
    el.textContent = text;
    while (box.children.length > 2) box.removeChild(box.firstChild);
    box.appendChild(el);
    window.setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      window.setTimeout(function () { el.remove(); }, 260);
    }, 3200);
  }

  function statusLine(el, text, kind) {
    if (!el) return;
    el.textContent = text || "";
    if (kind) el.setAttribute("data-kind", kind);
    else el.removeAttribute("data-kind");
  }

  function money(value) {
    var n = Number(value) || 0;
    return n.toLocaleString("en-US");
  }










/* ==========================================================
   نافذة التأكيد
   بدل نافذة المتصفح، بنافذة من شكل اللوحة. بترجع وعد
   بقرار المستخدم: صح أو غلط
   ========================================================== */

  function askConfirm(text) {
    return new Promise(function (resolve) {
      var modal = $("#a-modal");
      var label = $("#a-modal-text");
      var ok = $("#a-modal-ok");
      var cancel = $("#a-modal-cancel");

      if (!modal || !label || !ok || !cancel) {
        resolve(window.confirm(text));
        return;
      }

      label.textContent = text;
      modal.hidden = false;
      ok.focus();

      function finish(answer) {
        modal.hidden = true;
        ok.removeEventListener("click", onOk);
        cancel.removeEventListener("click", onCancel);
        modal.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKey);
        resolve(answer);
      }

      function onOk() { finish(true); }
      function onCancel() { finish(false); }
      function onBackdrop(event) { if (event.target === modal) finish(false); }
      function onKey(event) { if (event.key === "Escape") finish(false); }

      ok.addEventListener("click", onOk);
      cancel.addEventListener("click", onCancel);
      modal.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKey);
    });
  }










/* ==========================================================
   الكتالوج
   البيانات اللي جاية من data.js، وتنضيفها في الشكل اللي اللوحة
   بتشتغل بيه، ونسخة احتياطية للتعديلات المحلية قبل النشر
   ========================================================== */

  var SOURCE = (window.RAFIF_DATA && typeof window.RAFIF_DATA === "object") ? window.RAFIF_DATA : {};

  function normalize(data) {
    var clean = {
      shop: data.shop && typeof data.shop === "object" ? data.shop : {
        name: "رفيف",
        phone: "201112841647",
        currency: "جنيه",
        city: "الإسكندرية"
      },
      categories: Array.isArray(data.categories) ? data.categories : [],
      defaultSizes: Array.isArray(data.defaultSizes) ? data.defaultSizes : [],
      products: Array.isArray(data.products) ? data.products : []
    };

    clean.products = clean.products.map(function (product, index) {
      return {
        no: String(product.no || (100 + index + 1)),
        name: String(product.name || "قطعة بدون اسم"),
        cat: String(product.cat || (clean.categories[0] ? clean.categories[0].id : "suits")),
        price: Number(product.price) || 0,
        desc: String(product.desc || ""),
        img: String(product.img || ""),
        sizes: Array.isArray(product.sizes) ? product.sizes.map(normalizeSize) : []
      };
    });

    clean.defaultSizes = clean.defaultSizes.map(normalizeSize);

    return clean;
  }

  function normalizeSize(size) {
    return {
      label: String(size.label || ""),
      from: Number(size.from) || 0,
      to: Number(size.to) || 0,
      note: String(size.note || "")
    };
  }

  var CATALOGUE = normalize(clone(SOURCE));

  var PUBLISHED = JSON.stringify(CATALOGUE);

  var editing = null;

  var draft = read(KEYS.draft, null);

  if (draft && draft.data) {
    CATALOGUE = normalize(draft.data);
  }

  function isDirty() {
    return JSON.stringify(CATALOGUE) !== PUBLISHED;
  }

  function saveDraft() {
    write(KEYS.draft, { data: CATALOGUE, at: new Date().toISOString() });
  }

  function updateIndicator() {
    var state = $("#a-state");
    var text = $("#a-state-text");
    if (!state || !text) return;
    if (isDirty()) {
      state.setAttribute("data-kind", "dirty");
      text.textContent = "فيه تعديلات مش منشورة";
    } else {
      state.setAttribute("data-kind", "ok");
      text.textContent = "كله محفوظ ومنشور";
    }
  }

  function markDirty() {
    saveDraft();
    updateIndicator();
  }










/* ==========================================================
   بوابة الشيفرة
   تخزين الشيفرة مشفّرة بـ PBKDF2-SHA256 وملح عشوائي، والتحقق
   منها من غير ما تتخزن نص عادي في أي مكان
   ========================================================== */

  function bytesToBase64(bytes) {
    var binary = "";
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return window.btoa(binary);
  }

  function base64ToBytes(text) {
    var binary = window.atob(text);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function derive(pass, saltBytes) {
    var enc = new TextEncoder();
    return window.crypto.subtle
      .importKey("raw", enc.encode(pass), { name: "PBKDF2" }, false, ["deriveBits"])
      .then(function (key) {
        return window.crypto.subtle.deriveBits({
          name: "PBKDF2",
          salt: saltBytes,
          iterations: PBKDF2_ROUNDS,
          hash: "SHA-256"
        }, key, 256);
      })
      .then(function (bits) {
        return bytesToBase64(new Uint8Array(bits));
      });
  }

  function storedPass() {
    return read(KEYS.pass, null);
  }

  function setPass(pass) {
    var salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    return derive(pass, salt).then(function (hash) {
      write(KEYS.pass, { salt: bytesToBase64(salt), hash: hash, at: new Date().toISOString() });
      return true;
    });
  }

  function checkPass(pass) {
    var saved = storedPass();
    if (!saved) return Promise.resolve(false);
    return derive(pass, base64ToBytes(saved.salt)).then(function (hash) {
      return hash === saved.hash;
    });
  }

  function openSession() {
    try {
      window.sessionStorage.setItem(KEYS.session, String(Date.now()));
    } catch (error) {
      /* لو الجلسة مش متاحة، هيطلب الشيفرة كل مرة · مش مشكلة. */
    }
  }

  function sessionOpen() {
    try {
      var at = Number(window.sessionStorage.getItem(KEYS.session) || 0);
      if (!at) return false;
      return Date.now() - at < SESSION_HOURS * 60 * 60 * 1000;
    } catch (error) {
      return false;
    }
  }

  function closeSession() {
    try {
      window.sessionStorage.removeItem(KEYS.session);
    } catch (error) {
      /* مش مشكلة. */
    }
  }

  function showGate() {
    var gate = $("#gate");
    var app = $("#app");
    if (gate) gate.hidden = false;
    if (app) app.hidden = true;
    var input = $("#gate-pass");
    if (input) {
      input.value = "";
      input.focus();
    }
  }

  function showApp() {
    var gate = $("#gate");
    var app = $("#app");
    if (gate) gate.hidden = true;
    if (app) app.hidden = false;
    renderProducts();
    renderDefaults();
    loadGithubSettings();
    updatePassAge();
    markDirty();
    showDraftBanner();
  }

  function initGate() {
    var form = $("#gate-form");
    var msg = $("#gate-msg");
    var confirmField = $("#gate-confirm-field");
    var confirmInput = $("#gate-confirm");
    var title = $("#gate-title");
    var sub = $("#gate-sub");
    var label = $("#gate-pass-label");
    var submit = $("#gate-submit");

    var has = !!storedPass();

    if (has) {
      if (title) title.textContent = "لوحة الإدارة";
      if (sub) sub.textContent = "اكتب الشيفرة اللي عملتها عشان تدخل.";
      if (label) label.textContent = "الشيفرة";
      if (submit) submit.textContent = "افتح اللوحة";
    } else {
      if (title) title.textContent = "أول مرة · اعمل شيفرة";
      if (sub) sub.textContent = "مفيش شيفرة متخزنة على المتصفح ده. اختار شيفرة طويلة وسهل تفتكرها.";
      if (label) label.textContent = "الشيفرة الجديدة";
      if (submit) submit.textContent = "احفظ الشيفرة وافتح";
      if (confirmField) confirmField.hidden = false;
      if (confirmInput) confirmInput.setAttribute("autocomplete", "new-password");
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = $("#gate-pass").value;

        if (!value || value.length < 4) {
          msg.textContent = "الشيفرة قصيرة · أربع حروف على الأقل.";
          return;
        }

        if (!storedPass()) {
          var again = confirmInput ? confirmInput.value : "";
          if (value !== again) {
            msg.textContent = "الشيفرتين مش زي بعض.";
            return;
          }
          msg.textContent = "بجهز الشيفرة…";
          setPass(value).then(function () {
            openSession();
            msg.textContent = "";
            showApp();
            toast("الشيفرة اتحفظت على المتصفح ده", "ok");
          });
          return;
        }

        msg.textContent = "بتأكد…";
        checkPass(value).then(function (ok) {
          if (!ok) {
            msg.textContent = "الشيفرة غلط.";
            return;
          }
          openSession();
          msg.textContent = "";
          showApp();
        });
      });
    }

    var reset = $("#gate-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        askConfirm("هتمسح الشيفرة من المتصفح ده وتقدر تحط واحدة جديدة. تحب تكمل؟").then(function (yes) {
          if (!yes) return;
          drop(KEYS.pass);
          closeSession();
          window.location.reload();
        });
      });
    }

    var lock = $("#a-lock");
    if (lock) {
      lock.addEventListener("click", function () {
        closeSession();
        showGate();
        toast("اللوحة اتقفلت", "ok");
      });
    }

    if (storedPass() && sessionOpen()) {
      showApp();
    } else {
      showGate();
    }
  }










/* ==========================================================
   تبويبات اللوحة
   كل تاب بيفتح قسمه ويقفل الباقي، والحالة بتتحفظ في العنوان
   ========================================================== */

  var TABS = [
    { tab: "tab-pieces", panel: "panel-pieces" },
    { tab: "tab-sizes", panel: "panel-sizes" },
    { tab: "tab-publish", panel: "panel-publish" },
    { tab: "tab-help", panel: "panel-help" }
  ];

  function openTab(which) {
    TABS.forEach(function (item) {
      var tab = document.getElementById(item.tab);
      var panel = document.getElementById(item.panel);
      var on = item.tab === which;
      if (tab) tab.setAttribute("aria-selected", on ? "true" : "false");
      if (panel) panel.hidden = !on;
    });
  }

  function initTabs() {
    TABS.forEach(function (item) {
      var tab = document.getElementById(item.tab);
      if (!tab) return;
      tab.addEventListener("click", function () {
        openTab(item.tab);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }










/* ==========================================================
   قائمة القطع
   عرض كل قطعة بسطر، وأزرار التعديل والمسح والترتيب
   ========================================================== */

  function showDraftBanner() {
    var banner = $("#draft-banner");
    var text = $("#draft-text");
    if (!banner || !text) return;
    if (draft && isDirty()) {
      banner.hidden = false;
      text.textContent = "فيه تعديلات محفوظة على المتصفح ده من مرة سابقة، لسه مش منشورة على GitHub.";
    } else {
      banner.hidden = true;
    }
  }

  var productFilter = "";

  function renderProducts() {
    var box = $("#product-list");
    if (!box) return;

    renderStats();

    if (!CATALOGUE.products.length) {
      box.innerHTML = '<p class="p-empty">مفيش قطع لسه. اضغط "+ قطعة جديدة" وابدأ.</p>';
      updateCount(0);
      return;
    }

    var q = productFilter.trim().toLowerCase();
    var rows = CATALOGUE.products.map(function (product, index) {
      return { product: product, index: index };
    }).filter(function (row) {
      if (!q) return true;
      return (row.product.name + " " + row.product.no).toLowerCase().indexOf(q) >= 0;
    });

    updateCount(rows.length);

    if (!rows.length) {
      box.innerHTML = '<p class="p-empty">مفيش قطعة بالاسم أو الرقم ده.</p>';
      return;
    }

    box.innerHTML = rows.map(function (row) {
      var product = row.product;
      var index = row.index;
      var range = sizeRange(product.sizes);
      return '' +
        '<div class="p-item" data-index="' + index + '">' +
          '<span class="p-no">' + esc(product.no) + '</span>' +
          '<div class="p-main">' +
            '<b>' + esc(product.name) + '</b>' +
            '<span>' + esc(categoryName(product.cat)) + ' · ' + money(product.price) + ' ' + esc(CATALOGUE.shop.currency) +
              ' · ' + product.sizes.length + ' مقاسات' + (range ? ' · ' + range : '') + '</span>' +
          '</div>' +
          '<div class="p-actions">' +
            '<button class="btn btn-line btn-move" type="button" data-move="-1" data-index="' + index + '" aria-label="طلّع القطعة">▲</button>' +
            '<button class="btn btn-line btn-move" type="button" data-move="1" data-index="' + index + '" aria-label="نزّل القطعة">▼</button>' +
            '<button class="btn btn-accent" type="button" data-edit="' + index + '">تعديل</button>' +
            '<button class="btn btn-line" type="button" data-dup="' + index + '">نسخة</button>' +
            '<button class="btn btn-line" type="button" data-del="' + index + '">مسح</button>' +
          '</div>' +
        '</div>';
    }).join("");
  }










/* ==========================================================
   عدد القطع والإحصائيات
   سطر بيقولك كام قطعة معروضة من الإجمالي، وأربع أرقام فوق
   ========================================================== */

  function updateCount(shown) {
    var el = $("#p-count");
    if (!el) return;
    var total = CATALOGUE.products.length;
    el.textContent = shown === total ? total + " قطعة" : shown + " من " + total + " قطعة";
  }

  function renderStats() {
    var box = $("#a-stats");
    if (!box) return;

    var last = read(KEYS.publish, null);
    var lastText = "—";
    if (last && last.at) {
      var at = new Date(last.at);
      if (!isNaN(at.getTime())) {
        lastText = at.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
      }
    }

    var stats = [
      { value: String(CATALOGUE.products.length), label: "قطعة في الكتالوج" },
      { value: String(CATALOGUE.categories.length), label: "أقسام" },
      { value: String(CATALOGUE.defaultSizes.length), label: "مقاس افتراضي" },
      { value: lastText, label: lastText === "—" ? "آخر نشر · لسه" : "آخر نشر" }
    ];

    box.innerHTML = stats.map(function (item) {
      return '<div class="a-stat"><b>' + esc(item.value) + '</b><span>' + esc(item.label) + '</span></div>';
    }).join("");
  }










  function categoryName(id) {
    var found = CATALOGUE.categories.filter(function (cat) { return cat.id === id; })[0];
    return found ? found.name : id;
  }

  function sizeRange(sizes) {
    if (!sizes || !sizes.length) return "";
    var from = Math.min.apply(null, sizes.map(function (s) { return Number(s.from) || 0; }));
    var to = Math.max.apply(null, sizes.map(function (s) { return Number(s.to) || 0; }));
    return from + "–" + to + " كجم";
  }










/* ==========================================================
   محرر القطعة
   فورم إضافة وتعديل: الرقم والاسم والقسم والسعر والوصف والصورة
   والمقاسات، وكل مقاس ليه مدى وزن وملاحظة
   ========================================================== */

  function blankProduct() {
    var next = 101;
    CATALOGUE.products.forEach(function (product) {
      var n = parseInt(product.no, 10);
      if (!isNaN(n) && n >= next) next = n + 1;
    });

    return {
      no: String(next),
      name: "",
      cat: CATALOGUE.categories[0] ? CATALOGUE.categories[0].id : "suits",
      price: 0,
      desc: "",
      img: "",
      sizes: CATALOGUE.defaultSizes.map(function (size) { return normalizeSize(size); })
    };
  }

  function paintPreview() {
    var box = $("#f-preview");
    if (!box) return;

    var name = $("#f-name") ? $("#f-name").value.trim() : "";
    var cat = $("#f-cat") ? $("#f-cat").value : "";
    var price = $("#f-price") ? Number($("#f-price").value) : 0;
    var desc = $("#f-desc") ? $("#f-desc").value.trim() : "";
    var img = $("#f-img") ? $("#f-img").value.trim() : "";
    var no = $("#f-no") ? $("#f-no").value.trim() : "";

    var media = img
      ? '<img src="' + esc(img) + '" alt="">'
      : esc(no || "—");

    box.innerHTML = '' +
      '<div class="a-preview-media">' + media + '</div>' +
      '<div class="a-preview-body">' +
        '<span class="pv-cat">' + esc(categoryName(cat)) + '</span>' +
        '<b>' + esc(name || "اسم القطعة") + '</b>' +
        '<span class="pv-desc">' + esc(desc || "الوصف هيظهر هنا زي ما بيتكتب في الكارت.") + '</span>' +
        '<span class="pv-price">' + money(isNaN(price) ? 0 : price) + ' ' + esc(CATALOGUE.shop.currency) + '</span>' +
      '</div>';
  }

/* ==========================================================
   صورة القطعة
   طريقتين: رابط جاهز من النت، أو صورة من جهازك.
   الصورة من الجهاز بتتصغر في المتصفح، وبعدين بتترفع
   للمستودع على GitHub في assets/uploads، والبيانات
   بتشاور على المسار ده. يعني مفيش صور مدمجة في data.js.
   ========================================================== */

  var IMG_MAX_SIDE = 1400;
  var IMG_QUALITY = 0.86;
  var IMG_FOLDER = "assets/uploads/";

  function initImagePicker() {
    var input = $("#f-img");
    var file = $("#f-img-file");
    var pick = $("#f-img-pick");
    var clear = $("#f-img-clear");
    var hint = $("#f-img-hint");
    if (!input || !file || !pick || !clear) return;

    pick.addEventListener("click", function () {
      var settings = ghSettings();
      if (!ghReady(settings)) {
        if (hint) hint.textContent = "عشان ترفع صورة من جهازك، ظبط إعدادات النشر (المستودع والتوكن) الأول. أو الصق رابط صورة جاهز من النت.";
        return;
      }
      file.click();
    });

    clear.addEventListener("click", function () {
      input.value = "";
      if (hint) hint.textContent = "اتشالت. القطعة هتظهر بأيقونة القسم ورقمها.";
      paintPreview();
    });

    file.addEventListener("change", function () {
      var picked = file.files && file.files[0];
      if (!picked) return;

      if (!/^image\//.test(picked.type)) {
        if (hint) hint.textContent = "الملف ده مش صورة. اختار صورة JPG أو PNG أو WebP.";
        return;
      }

      var settings = ghSettings();
      if (!ghReady(settings)) {
        if (hint) hint.textContent = "ظبط إعدادات النشر الأول (المستودع والتوكن) عشان نقدر نرفع الصورة.";
        return;
      }

      pick.disabled = true;
      if (hint) hint.textContent = "بنجهز الصورة ونرفعها…";

      var no = String(($("#f-no") || {}).value || "").trim();

      shrinkImage(picked).then(function (out) {
        var name = IMG_FOLDER + (no ? no + "-" : "") + Date.now() + ".jpg";
        return ghPut(settings, name, out.b64, "صورة القطعة " + (no || "") + " من لوحة رفيف")
          .then(function () {
            input.value = name;
            if (hint) {
              hint.textContent = "اترفعت على المستودع: " + name + " (" + out.kb + " كيلوبايت، " +
                out.w + "×" + out.h + "). هتظهر على الموقع بعد ما تنشر البيانات.";
            }
            paintPreview();
          });
      }).catch(function (error) {
        if (hint) hint.textContent = (error && error.message) || "مقدرناش نرفع الصورة. جرّب تاني.";
      }).then(function () {
        pick.disabled = false;
        file.value = "";
      });
    });
  }

  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("مقدرناش نقرا الملف.")); };
      reader.onload = function () {
        var image = new Image();
        image.onerror = function () { reject(new Error("الملف مش صورة مقروءة.")); };
        image.onload = function () {
          var w = image.naturalWidth || image.width;
          var h = image.naturalHeight || image.height;
          var scale = Math.min(1, IMG_MAX_SIDE / Math.max(w, h));
          var outW = Math.max(1, Math.round(w * scale));
          var outH = Math.max(1, Math.round(h * scale));

          var canvas = document.createElement("canvas");
          canvas.width = outW;
          canvas.height = outH;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outW, outH);
          ctx.drawImage(image, 0, 0, outW, outH);

          var dataUrl = canvas.toDataURL("image/jpeg", IMG_QUALITY);
          var b64 = String(dataUrl).split(",")[1] || "";
          resolve({ b64: b64, w: outW, h: outH, kb: Math.round(b64.length * 0.75 / 1024) });
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function openForm(index) {
    editing = typeof index === "number" ? index : null;
    var product = editing === null ? blankProduct() : clone(CATALOGUE.products[editing]);
    var box = $("#product-form");
    if (!box) return;

    box.hidden = false;
    box.innerHTML = '' +
      '<div class="form-card">' +
        '<h2><span class="n">' + (editing === null ? "+" : "✎") + '</span>' +
          (editing === null ? "قطعة جديدة" : "تعديل: " + esc(product.name || "بدون اسم")) + '</h2>' +

        '<div class="form-grid">' +
          '<div class="field">' +
            '<label for="f-no">رقم القطعة</label>' +
            '<input class="input" id="f-no" type="text" inputmode="numeric" value="' + esc(product.no) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-name">اسم القطعة</label>' +
            '<input class="input" id="f-name" type="text" value="' + esc(product.name) + '" placeholder="مثال: البدلة الكاملة">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-cat">القسم</label>' +
            '<select class="input" id="f-cat">' + CATALOGUE.categories.map(function (cat) {
              return '<option value="' + esc(cat.id) + '"' + (cat.id === product.cat ? " selected" : "") + '>' + esc(cat.name) + '</option>';
            }).join("") + '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-price">السعر (' + esc(CATALOGUE.shop.currency) + ')</label>' +
            '<input class="input" id="f-price" type="number" min="0" step="50" value="' + esc(product.price) + '">' +
          '</div>' +
          '<div class="field span-2">' +
            '<label for="f-desc">الوصف</label>' +
            '<textarea class="input" id="f-desc" rows="3" placeholder="سطرين عن القطعة والقماش والمقاس">' + esc(product.desc) + '</textarea>' +
          '</div>' +
          '<div class="field span-2">' +
            '<label for="f-img">صورة القطعة (اختياري)</label>' +
            '<div class="img-row">' +
              '<input class="input" id="f-img" type="text" dir="ltr" value="' + esc(product.img) + '" placeholder="https://example.com/dress.jpg أو assets/pieces/101.jpg">' +
              '<button class="btn btn-line on-light" id="f-img-pick" type="button">ارفع من جهازك</button>' +
              '<button class="btn btn-line on-light" id="f-img-clear" type="button">امسح</button>' +
            '</div>' +
            '<input type="file" id="f-img-file" accept="image/*" hidden>' +
            '<p class="field-hint" id="f-img-hint">الصق رابط صورة، أو ارفع صورة من جهازك: بتترفع للمستودع في assets/uploads والبيانات بتشاور عليها.</p>' +
          '</div>' +
        '</div>' +

        '<div class="a-preview" id="f-preview"></div>' +

        '<h2 style="margin-top:22px"><span class="n">≡</span> المقاسات ومدى الوزن</h2>' +
        '<div class="size-head"><span>المقاس</span><span>من (كجم)</span><span>إلى (كجم)</span><span class="h-note">ملاحظة</span><span></span></div>' +
        '<div class="sizes-editor" id="f-sizes"></div>' +

        '<div class="tool-row">' +
          '<button class="btn btn-line on-light" id="f-add-size" type="button">+ مقاس</button>' +
          '<button class="btn btn-line on-light" id="f-default-sizes" type="button">استخدم المقاسات الافتراضية</button>' +
        '</div>' +

        '<div class="tool-row" style="margin-top:22px">' +
          '<button class="btn btn-accent" id="f-save" type="button">حفظ القطعة</button>' +
          '<button class="btn btn-line on-light" id="f-cancel" type="button">إلغاء</button>' +
        '</div>' +
        '<p class="status-line" id="f-msg" aria-live="polite"></p>' +
      '</div>';

    renderSizeRows($("#f-sizes"), product.sizes);
    paintPreview();

    ["f-no", "f-name", "f-cat", "f-price", "f-desc", "f-img"].forEach(function (id) {
      var field = document.getElementById(id);
      if (!field) return;
      field.addEventListener("input", paintPreview);
      field.addEventListener("change", paintPreview);
    });

    initImagePicker();

    var formBox = $("#product-form");
    if (formBox) {
      formBox.addEventListener("keydown", function (event) {
        if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "s") {
          event.preventDefault();
          saveProduct(product);
          return;
        }
        if (event.key === "Escape") {
          box.hidden = true;
          box.innerHTML = "";
          editing = null;
        }
      });
    }

    var save = $("#f-save");
    if (save) {
      save.addEventListener("click", function () { saveProduct(product); });
    }

    var cancel = $("#f-cancel");
    if (cancel) {
      cancel.addEventListener("click", function () {
        box.hidden = true;
        box.innerHTML = "";
        editing = null;
      });
    }

    var add = $("#f-add-size");
    if (add) {
      add.addEventListener("click", function () {
        var row = { label: "", from: 0, to: 0, note: "" };
        product.sizes.push(row);
        renderSizeRows($("#f-sizes"), product.sizes);
      });
    }

    var useDefaults = $("#f-default-sizes");
    if (useDefaults) {
      useDefaults.addEventListener("click", function () {
        product.sizes = CATALOGUE.defaultSizes.map(function (size) { return normalizeSize(size); });
        renderSizeRows($("#f-sizes"), product.sizes);
        toast("المقاسات الافتراضية اتحطت · لسه محتاج تحفظ", "ok");
      });
    }

    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderSizeRows(box, sizes) {
    if (!box) return;

    if (!sizes.length) {
      box.innerHTML = '<p class="field-hint">مفيش مقاسات · زود مقاس أو استخدم الافتراضي.</p>';
      return;
    }

    box.innerHTML = sizes.map(function (size, index) {
      return '' +
        '<div class="size-row" data-size="' + index + '">' +
          '<input class="input" data-key="label" type="text" value="' + esc(size.label) + '" placeholder="ميديام">' +
          '<input class="input" data-key="from" type="number" min="0" max="300" value="' + esc(size.from) + '">' +
          '<input class="input" data-key="to" type="number" min="0" max="300" value="' + esc(size.to) + '">' +
          '<input class="input s-note" data-key="note" type="text" value="' + esc(size.note) + '" placeholder="اختياري">' +
          '<button class="s-del" type="button" data-size-del="' + index + '" aria-label="امسح المقاس">×</button>' +
        '</div>';
    }).join("");

    $$("[data-key]", box).forEach(function (input) {
      input.addEventListener("input", function () {
        var row = input.closest(".size-row");
        var index = Number(row.getAttribute("data-size"));
        var key = input.getAttribute("data-key");
        if (!sizes[index]) return;
        sizes[index][key] = key === "from" || key === "to" ? Number(input.value) : input.value;
      });
    });

    $$("[data-size-del]", box).forEach(function (button) {
      button.addEventListener("click", function () {
        var index = Number(button.getAttribute("data-size-del"));
        sizes.splice(index, 1);
        renderSizeRows(box, sizes);
      });
    });
  }

  function saveProduct(product) {
    var msg = $("#f-msg");
    var no = String($("#f-no").value || "").trim();
    var name = String($("#f-name").value || "").trim();
    var cat = $("#f-cat").value;
    var price = Number($("#f-price").value);
    var desc = String($("#f-desc").value || "").trim();
    var img = String($("#f-img").value || "").trim();

    if (!no) { statusLine(msg, "اكتب رقم القطعة.", "err"); return; }

    var duplicate = CATALOGUE.products.some(function (item, index) {
      return item.no === no && index !== editing;
    });

    if (duplicate) { statusLine(msg, "الرقم ده مستخدم في قطعة تانية.", "err"); return; }

    if (!name) { statusLine(msg, "اكتب اسم القطعة.", "err"); return; }

    if (isNaN(price) || price < 0) { statusLine(msg, "السعر لازم يكون رقم.", "err"); return; }

    if (!product.sizes.length) { statusLine(msg, "القطعة محتاجة مقاس واحد على الأقل.", "err"); return; }

    var badSize = product.sizes.filter(function (size) {
      return !size.label || isNaN(Number(size.from)) || isNaN(Number(size.to)) || Number(size.from) >= Number(size.to);
    })[0];

    if (badSize) {
      statusLine(msg, "كل مقاس محتاج اسم، و\"من\" أصغر من \"إلى\".", "err");
      return;
    }

    var sorted = product.sizes.map(normalizeSize).sort(function (a, b) {
      return Number(a.from) - Number(b.from);
    });

    for (var i = 1; i < sorted.length; i += 1) {
      if (Number(sorted[i].from) < Number(sorted[i - 1].to)) {
        statusLine(msg, "المدى بتاع \"" + sorted[i - 1].label + "\" و\"" + sorted[i].label +
          "\" متداخل. خلي \"من\" كل مقاس أكبر من أو يساوي \"إلى\" اللي قبله.", "err");
        return;
      }
    }

    var record = {
      no: no,
      name: name,
      cat: cat,
      price: price,
      desc: desc,
      img: img,
      sizes: sorted
    };

    if (editing === null) CATALOGUE.products.push(record);
    else CATALOGUE.products[editing] = record;

    editing = null;
    var box = $("#product-form");
    if (box) { box.hidden = true; box.innerHTML = ""; }

    renderProducts();
    markDirty();
    toast("القطعة اتحفظت · لسه محتاجة تنشر", "ok");
  }










/* ==========================================================
   أحداث قائمة القطع
   تعديل، مسح، وترتيب القطع فوق وتحت
   ========================================================== */

  function initProductEvents() {
    var add = $("#a-add-product");
    if (add) {
      add.addEventListener("click", function () { openForm(null); });
    }

    document.addEventListener("click", function (event) {
      var edit = event.target.closest("[data-edit]");
      if (edit) {
        openForm(Number(edit.getAttribute("data-edit")));
        return;
      }

      var dup = event.target.closest("[data-dup]");
      if (dup) {
        var dupIndex = Number(dup.getAttribute("data-dup"));
        var original = CATALOGUE.products[dupIndex];
        if (!original) return;
        var copy = clone(original);
        var nextNo = 101;
        CATALOGUE.products.forEach(function (item) {
          var n = parseInt(item.no, 10);
          if (!isNaN(n) && n >= nextNo) nextNo = n + 1;
        });
        copy.no = String(nextNo);
        copy.name = original.name + " (نسخة)";
        CATALOGUE.products.splice(dupIndex + 1, 0, copy);
        renderProducts();
        markDirty();
        toast("اتعملت نسخة · غيّر الاسم والرقم وبعدين انشر", "ok");
        return;
      }

      var del = event.target.closest("[data-del]");
      if (del) {
        var index = Number(del.getAttribute("data-del"));
        var product = CATALOGUE.products[index];
        if (!product) return;
        askConfirm("هتمسح \"" + product.name + "\" من الكتالوج. تحب تكمل؟").then(function (yes) {
          if (!yes) return;
          CATALOGUE.products.splice(index, 1);
          renderProducts();
          markDirty();
          toast("القطعة اتمسحت · لسه محتاجة تنشر", "ok");
        });
        return;
      }

      var move = event.target.closest("[data-move]");
      if (move) {
        var from = Number(move.getAttribute("data-index"));
        var step = Number(move.getAttribute("data-move"));
        var to = from + step;
        if (to < 0 || to >= CATALOGUE.products.length) return;
        var moved = CATALOGUE.products.splice(from, 1)[0];
        CATALOGUE.products.splice(to, 0, moved);
        renderProducts();
        markDirty();
      }
    });

    var restore = $("#draft-restore");
    if (restore) {
      restore.addEventListener("click", function () {
        $("#draft-banner").hidden = true;
      });
    }

    var dropDraft = $("#draft-drop");
    if (dropDraft) {
      dropDraft.addEventListener("click", function () {
        drop(KEYS.draft);
        draft = null;
        CATALOGUE = normalize(JSON.parse(PUBLISHED));
        renderProducts();
        renderDefaults();
        updateIndicator();
        showDraftBanner();
        toast("رجعنا لآخر نسخة منشورة", "ok");
      });
    }
  }










/* ==========================================================
   المقاسات الافتراضية
   تحرير المجموعة اللي بتتنسخ لأي قطعة جديدة
   ========================================================== */

  function renderDefaults() {
    renderSizeRows($("#default-sizes-editor"), CATALOGUE.defaultSizes);
  }

  function initDefaults() {
    var add = $("#a-add-default");
    if (add) {
      add.addEventListener("click", function () {
        CATALOGUE.defaultSizes.push({ label: "", from: 0, to: 0, note: "" });
        renderDefaults();
      });
    }

    var save = $("#a-save-defaults");
    if (save) {
      save.addEventListener("click", function () {
        var msg = $("#defaults-msg");
        var bad = CATALOGUE.defaultSizes.filter(function (size) {
          return !size.label || Number(size.from) >= Number(size.to);
        })[0];

        if (bad) {
          statusLine(msg, "كل مقاس محتاج اسم، و\"من\" أصغر من \"إلى\".", "err");
          return;
        }

        markDirty();
        statusLine(msg, "اتحفظت · لسه محتاجة تنشر", "ok");
        toast("المقاسات الافتراضية اتحفظت", "ok");
      });
    }
  }










/* ==========================================================
   النشر على GitHub
   قراءة الملف من المستودع وكتابته عن طريق Contents API
   بالتوكن اللي في المتصفح بس
   ========================================================== */

  function ghSettings() {
    return read(KEYS.gh, { owner: "", repo: "", branch: "main", path: "data.js", token: "" });
  }

  function loadGithubSettings() {
    var saved = ghSettings();
    if ($("#gh-owner")) $("#gh-owner").value = saved.owner || "";
    if ($("#gh-repo")) $("#gh-repo").value = saved.repo || "";
    if ($("#gh-branch")) $("#gh-branch").value = saved.branch || "main";
    if ($("#gh-path")) $("#gh-path").value = saved.path || "data.js";
    if ($("#gh-token")) $("#gh-token").value = saved.token || "";
  }

  function readGithubForm() {
    return {
      owner: String($("#gh-owner").value || "").trim(),
      repo: String($("#gh-repo").value || "").trim(),
      branch: String($("#gh-branch").value || "main").trim(),
      path: String($("#gh-path").value || "data.js").trim(),
      token: String($("#gh-token").value || "").trim()
    };
  }

  function ghReady(settings) {
    return settings.owner && settings.repo && settings.path && settings.token;
  }

  function ghUrl(settings, path) {
    return "https://api.github.com/repos/" + settings.owner + "/" + settings.repo +
      "/contents/" + (path || settings.path) + "?ref=" + encodeURIComponent(settings.branch || "main");
  }

  function ghPut(settings, path, base64, message) {
    return fetch(ghUrl(settings, path), {
      method: "PUT",
      headers: ghHeaders(settings),
      body: JSON.stringify({
        message: message || "رفع صورة من لوحة رفيف",
        content: base64,
        branch: settings.branch || "main"
      })
    }).then(function (response) {
      if (response.status === 422) {
        throw new Error("الملف موجود بالفعل على المستودع · جرّب ترفع الصورة تاني.");
      }
      if (!response.ok) throw new Error(ghError(response));
      return response.json();
    });
  }

  function ghHeaders(settings) {
    return {
      "Authorization": "Bearer " + settings.token,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    };
  }

  function utf8ToBase64(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = "";
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return window.btoa(binary);
  }

  function base64ToUtf8(text) {
    var binary = window.atob(String(text || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function ghError(response) {
    if (response.status === 401) return "التوكن غلط أو منتهي.";
    if (response.status === 403) return "التوكن مش معاه صلاحية كتابة على المستودع.";
    if (response.status === 404) return "المستودع أو المسار مش موجود · راجع اسم المستودع والمسار.";
    if (response.status === 409) return "الملف اتغير من مكان تاني · اقرا من GitHub الأول وبعدين انشر.";
    if (response.status === 422) return "GitHub رفض الطلب · راجع الفرع والمسار.";
    return "GitHub رجّع خطأ رقم " + response.status + ".";
  }

  function ghRead(settings) {
    return fetch(ghUrl(settings), { headers: ghHeaders(settings), cache: "no-store" })
      .then(function (response) {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(ghError(response));
        return response.json();
      });
  }

  function ghWrite(settings, text, sha, message) {
    var body = {
      message: message || "تحديث بيانات الموقع من لوحة رفيف",
      content: utf8ToBase64(text),
      branch: settings.branch || "main"
    };

    if (sha) body.sha = sha;

    return fetch(ghUrl(settings), {
      method: "PUT",
      headers: ghHeaders(settings),
      body: JSON.stringify(body)
    }).then(function (response) {
      if (!response.ok) throw new Error(ghError(response));
      return response.json();
    });
  }










/* ==========================================================
   تحويل البيانات لملف data.js
   نفس شكل الملف اللي الموقع بيقراه، وبيرجع يتقرا تاني
   ========================================================== */

  var DATA_HEADER = [
    "/* ==========================================================",
    "   [1] مقدمة الملف",
    "   ----------------------------------------------------------",
    "   إيه ده: بيانات الموقع كاملة: المحل، الأقسام، المقاسات الافتراضية، والقطع.",
    "   window.RAFIF_DATA هو الاسم اللي script.js بيدور عليه عشان يقرا البيانات دي.",
    "   الملف ده بيتكتب من لوحة الإدارة (admin.html) لما تدوس (حفظ ونشر).",
    "   يعني أي تعديل تعمله هنا بإيدك، النشر الجاي من اللوحة هيكتب فوقه.",
    "   لو الملف مش موجود، الموقع بيمشي بالبيانات المكتوبة جوه script.js.",
    "   التعليقات اللي فوق كل قسم بتتشال قبل القراءة، فهي للشرح بس ومش بتأثر على البيانات.",
    "   ========================================================== */",
    ""
  ].join("\n");

  var DATA_GAP = "\n\n\n\n\n\n\n\n\n\n";

  function dataPad(text, spaces) {
    var pad = "";
    for (var i = 0; i < spaces; i += 1) pad += " ";
    return String(text).split("\n").map(function (line, index) {
      return index === 0 ? line : pad + line;
    }).join("\n");
  }

  function indentAll(text, spaces) {
    var pad = "";
    for (var i = 0; i < spaces; i += 1) pad += " ";
    return String(text).split("\n").map(function (line) {
      return line ? pad + line : line;
    }).join("\n");
  }

  function dataBanner(number, title, body) {
    var bar = "==========================================================";
    var line = "----------------------------------------------------------";
    var out = ["/* " + bar, "   [" + number + "] " + title, "   " + line];
    body.forEach(function (item) { out.push("   " + item); });
    out.push("   " + bar + " */");
    return out.join("\n");
  }

  var DATA_BODY = {
    shop: [
      "إيه ده: بيانات المحل اللي بتظهر في الموقع وفي رسالة الواتساب.",
      "name: الاسم الظاهر. phone: رقم الواتساب بصيغة دولية من غير + ومن غير مسافات.",
      "currency: العملة اللي بتتكتب جنب كل سعر. city: المدينة اللي بتظهر في التواصل.",
      "لو غيّرت الرقم هنا، كل أزرار الواتساب في الموقع هتفتح على الرقم الجديد."
    ],
    categories: [
      "إيه ده: أقسام الموقع، وكل قسم فيه أربع حاجات.",
      "id: الاسم بالإنجليزي، وهو اللي القطع بتشاور عليه في خانة cat.",
      "name: الاسم اللي الزائر بيشوفه. icon: اسم الأيقونة من أيقونات script.js.",
      "desc: سطر صغير تحت اسم القسم في كارت القسم.",
      "خد بالك: لو غيّرت id قسم، لازم تغيّره في كل قطعة تابعة له، وإلا القطعة مش هتظهر تحته."
    ],
    defaultSizes: [
      "إيه ده: المقاسات الافتراضية اللي بتتنسخ لأي قطعة جديدة.",
      "label: اسم المقاس. from: بداية المدى بالكيلو. to: نهاية المدى (النهاية مش داخلة).",
      "note: ملاحظة اختيارية بتظهر جنب المقاس، سيبها فاضية لو مفيش.",
      "تعديل القسم ده مش بيغيّر مقاسات القطع الموجودة، هو للقطع الجديدة بس."
    ],
    placeholder: []
  };

  function dataProductBody(product) {
    return [
      "إيه ده: قطعة واحدة في الكتالوج: " + (product.name || "بدون اسم") + ".",
      "no: رقم القطعة، ولازم يبقى مختلف عن كل القطع التانية.",
      "cat: القسم اللي القطعة تابعة له، ولازم يطابق id قسم موجود فوق.",
      "price: السعر بالجنيه، رقم صحيح من غير فواصل ولا علامات.",
      "desc: الوصف اللي بيظهر في الكارت وفي صفحة القطعة.",
      "img: مسار صورة القطعة (اختياري). لو فاضي بتظهر أيقونة القسم ورقم القطعة.",
      "sizes: مقاسات القطعة. كل مقاس: label و from و to و note. لو مسحتها، القطعة بتاخد المقاسات الافتراضية."
    ];
  }

  function toDataFile(data) {
    var number = 2;
    var parts = [];

    parts.push(DATA_HEADER);

    parts.push([
      indentAll(dataBanner(number++, "بيانات المحل", DATA_BODY.shop), 2),
      '  "shop": ' + dataPad(JSON.stringify(data.shop, null, 2), 2) + ","
    ].join("\n"));

    parts.push([
      indentAll(dataBanner(number++, "الأقسام", DATA_BODY.categories), 2),
      '  "categories": ' + dataPad(JSON.stringify(data.categories, null, 2), 2) + ","
    ].join("\n"));

    parts.push([
      indentAll(dataBanner(number++, "المقاسات الافتراضية", DATA_BODY.defaultSizes), 2),
      '  "defaultSizes": ' + dataPad(JSON.stringify(data.defaultSizes, null, 2), 2) + ","
    ].join("\n"));

    parts.push([
      indentAll(dataBanner(number++, "القطع", [
        "إيه ده: الكتالوج كله. كل قطعة ليها قسم لوحدها تحت، وكل قسم بيشرح حقوله.",
        "الترتيب اللي القطع مكتوبة بيه هو الترتيب اللي بيظهر بيه في صفحة القطع.",
        "لو مسحت مقاسات قطعة، بتاخد المقاسات الافتراضية اللي فوق."
      ]), 2),
      '  "products": ['
    ].join("\n"));

    data.products.forEach(function (product, index) {
      var body = dataProductBody(product);
      var last = index === data.products.length - 1;
      var chunk = [
        indentAll(dataBanner(number++, "القطعة رقم " + product.no + " · " + (product.name || "بدون اسم"), body), 4),
        indentAll(JSON.stringify(product, null, 2), 4) + (last ? "" : ",")
      ].join("\n");
      if (last) chunk += "\n  ]";
      parts.push(chunk);
    });

    return DATA_HEADER + "\nwindow.RAFIF_DATA = {\n\n" + parts.slice(1).join(DATA_GAP + "\n") + "\n\n};\n";
  }

  function stripComments(text) {
    var out = "";
    var inString = false;
    for (var i = 0; i < text.length; i += 1) {
      var c = text.charAt(i);
      if (inString) {
        out += c;
        if (c === "\\") { out += text.charAt(i + 1); i += 1; }
        else if (c === '"') { inString = false; }
        continue;
      }
      if (c === '"') { inString = true; out += c; continue; }
      if (c === "/" && text.charAt(i + 1) === "*") {
        var end = text.indexOf("*/", i + 2);
        i = end < 0 ? text.length : end + 1;
        continue;
      }
      out += c;
    }
    return out;
  }

  function fromDataFile(text) {
    var start = text.indexOf("window.RAFIF_DATA");
    if (start < 0) throw new Error("الملف مش بصيغة data.js المتوقعة.");
    var brace = text.indexOf("{", start);
    var end = text.lastIndexOf("}");
    if (brace < 0 || end < 0) throw new Error("مش لاقي البيانات جوه الملف.");
    return JSON.parse(stripComments(text.slice(brace, end + 1)));
  }

/* ==========================================================
   أزرار النشر
   حفظ الإعدادات، القراءة من GitHub، النشر، والنسخة الاحتياطية
   ========================================================== */

  function initPublish() {
    var msg = $("#gh-msg");

    var saveSettings = $("#gh-save");
    if (saveSettings) {
      saveSettings.addEventListener("click", function () {
        var settings = readGithubForm();
        if (!settings.owner || !settings.repo) {
          statusLine(msg, "اكتب اسم المستخدم واسم المستودع الأول.", "err");
          return;
        }
        write(KEYS.gh, settings);
        statusLine(msg, "الإعدادات اتحفظت على المتصفح ده.", "ok");
        toast("إعدادات GitHub اتحفظت", "ok");
      });
    }

    var readBtn = $("#gh-test");
    if (readBtn) {
      readBtn.addEventListener("click", function () {
        var settings = readGithubForm();
        if (!ghReady(settings)) {
          statusLine(msg, "الإعدادات ناقصة · اسم المستخدم والمستودع والتوكن.", "err");
          return;
        }
        write(KEYS.gh, settings);
        statusLine(msg, "بقرا من GitHub…");
        ghRead(settings).then(function (file) {
          if (!file) {
            statusLine(msg, "مفيش ملف بالمسار ده على GitHub · أول نشر هيعمله.", "err");
            return;
          }
          var data = fromDataFile(base64ToUtf8(file.content));
          CATALOGUE = normalize(data);
          PUBLISHED = JSON.stringify(CATALOGUE);
          drop(KEYS.draft);
          draft = null;
          renderProducts();
          renderDefaults();
          updateIndicator();
          showDraftBanner();
          statusLine(msg, "اتقرا من GitHub · اللوحة دلوقتي على آخر نسخة منشورة.", "ok");
          toast("البيانات اتقرأت من GitHub", "ok");
        }).catch(function (error) {
          statusLine(msg, error.message, "err");
        });
      });
    }

    var publish = $("#gh-publish");
    if (publish) {
      publish.addEventListener("click", function () {
        publishNow(msg);
      });
    }

    var exportBtn = $("#backup-export");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var blob = new Blob([JSON.stringify(CATALOGUE, null, 2)], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "rafif-data-" + new Date().toISOString().slice(0, 10) + ".json";
        link.click();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        statusLine($("#backup-msg"), "النسخة اتنزلت.", "ok");
      });
    }

    var importInput = $("#backup-file");
    if (importInput) {
      importInput.addEventListener("change", function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var data = JSON.parse(String(reader.result));
            CATALOGUE = normalize(data);
            renderProducts();
            renderDefaults();
            markDirty();
            statusLine($("#backup-msg"), "الملف اتقرا · راجع وبعدين انشر.", "ok");
            toast("النسخة اتحمّلت", "ok");
          } catch (error) {
            statusLine($("#backup-msg"), "الملف مش JSON صالح.", "err");
          }
        };
        reader.readAsText(file);
      });
    }
  }

  function publishNow(msg) {
    var settings = readGithubForm();

    if (!ghReady(settings)) {
      statusLine(msg, "الإعدادات ناقصة · اسم المستخدم والمستودع والتوكن. كمّلها واضغط \"احفظ الإعدادات\".", "err");
      return;
    }

    write(KEYS.gh, settings);
    statusLine(msg, "بنشر…");

    var text = toDataFile(CATALOGUE);

    ghRead(settings).then(function (file) {
      return ghWrite(settings, text, file ? file.sha : null, "تحديث بيانات رفيف من اللوحة");
    }).then(function () {
      PUBLISHED = JSON.stringify(CATALOGUE);
      drop(KEYS.draft);
      draft = null;
      write(KEYS.publish, { at: new Date().toISOString() });
      updateIndicator();
      showDraftBanner();
      renderStats();
      statusLine(msg, "اتنشر على GitHub · الموقع هياخد التعديل في ثواني.", "ok");
      toast("اتنشر على GitHub", "ok");
    }).catch(function (error) {
      statusLine(msg, error.message + " التعديلات لسه محفوظة على المتصفح.", "err");
    });
  }










/* ==========================================================
   الشيفرة والأمان
   تغيير الشيفرة من جوه اللوحة، وذكر عمر الشيفرة الحالية
   ========================================================== */

  function updatePassAge() {
    var el = $("#pass-age");
    var saved = storedPass();
    if (!el) return;
    if (!saved) {
      el.textContent = "مفيش شيفرة متخزنة على المتصفح ده.";
      return;
    }
    var at = saved.at ? new Date(saved.at) : null;
    if (!at || isNaN(at.getTime())) {
      el.textContent = "الشيفرة متخزنة على المتصفح ده.";
      return;
    }
    var days = Math.max(0, Math.round((Date.now() - at.getTime()) / 86400000));
    el.textContent = "الشيفرة متخزنة على المتصفح ده من " + days + " يوم · مشفّرة، مش نص عادي.";
  }

  function initSecurity() {
    var change = $("#pass-change");
    var box = $("#pass-change-box");

    if (change && box) {
      change.addEventListener("click", function () {
        box.hidden = !box.hidden;
      });
    }

    var save = $("#pass-save");
    if (save) {
      save.addEventListener("click", function () {
        var msg = $("#pass-msg");
        var next = $("#pass-new").value;
        var again = $("#pass-confirm").value;

        if (!next || next.length < 4) {
          statusLine(msg, "الشيفرة قصيرة · أربع حروف على الأقل.", "err");
          return;
        }

        if (next !== again) {
          statusLine(msg, "الشيفرتين مش زي بعض.", "err");
          return;
        }

        setPass(next).then(function () {
          openSession();
          $("#pass-new").value = "";
          $("#pass-confirm").value = "";
          box.hidden = true;
          updatePassAge();
          statusLine(msg, "الشيفرة اتغيرت.", "ok");
          toast("الشيفرة اتغيرت", "ok");
        });
      });
    }

    var lock = $("#pass-lock");
    if (lock) {
      lock.addEventListener("click", function () {
        closeSession();
        showGate();
        toast("اللوحة اتقفلت", "ok");
      });
    }
  }










/* ==========================================================
   بدء التشغيل
   تشغيل كل الأجزاء بالترتيب، وربط التابات والأحداث
   ========================================================== */

  function initSearch() {
    var input = $("#p-search");
    if (!input) return;
    input.addEventListener("input", function () {
      productFilter = input.value;
      renderProducts();
    });
  }

  function initGuard() {
    window.addEventListener("beforeunload", function (event) {
      if (!isDirty()) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  function init() {
    initTabs();
    initGate();
    initProductEvents();
    initDefaults();
    initPublish();
    initSecurity();
    initSearch();
    initGuard();

    if (!window.RAFIF_DATA) {
      toast("مفيش ملف data.js · اللوحة بتبدأ من بيانات فاضية", "err");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
