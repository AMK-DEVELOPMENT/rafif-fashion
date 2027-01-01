/* ============================================================
   رفيف · script.js
   كل منطق الموقع في ملف واحد: البيانات، المقاسات، السلة،
   رسالة واتساب، الرسم، والتوجيه بين الصفحات.
   مفيش أي مكتبة خارجية. بيتحمّل قبل </body> مباشرة.
   ============================================================ */

(function () {
  "use strict";










  /* ==========================================================
     بيانات المحل
     الاسم ورقم الواتساب والعملة والمدينة.
     رقم الواتساب ده هو اللي كل الأزرار بتفتح عليه.
     ========================================================== */

  var SHOP = {
    name: "رفيف",
    phone: "201112841647",
    currency: "جنيه",
    city: "الإسكندرية"
  };










  /* ==========================================================
     المقاسات الافتراضية
     الاسم، ومن كام كيلو، لـ كام كيلو، وملاحظة اختيارية.
     المجموعة دي بتتنسخ لأي قطعة جديدة.
     ========================================================== */

  var DEFAULT_SIZES = [
    { label: "صغير", from: 55, to: 80, note: "" },
    { label: "ميديام", from: 80, to: 100, note: "" },
    { label: "لارج", from: 100, to: 120, note: "" },
    { label: "إكس لارج", from: 120, to: 140, note: "" },
    { label: "إكس إكس لارج", from: 140, to: 165, note: "" }
  ];










  /* ==========================================================
     الأقسام
     بدلات، قمصان، حريمي، تعديلات.
     كل قسم ليه أيقونة من أيقونات SVG اللي تحت.
     ========================================================== */

  var CATEGORIES = [
    { id: "suits", name: "بدلات", icon: "hanger", desc: "جاكيت وبنطلون على المقاس" },
    { id: "shirts", name: "قمصان", icon: "shirt", desc: "قطن مصري وياقة على مقاسك" },
    { id: "women", name: "حريمي", icon: "dress", desc: "عبايات وبدلات نسائية" },
    { id: "alter", name: "تعديلات", icon: "scissors", desc: "تضييق وتقصير وتعديل" }
  ];










  /* ==========================================================
     القطع
     كل قطعة: رقمها، اسمها، قسمها، سعرها، وصفها، ومقاساتها.
     لو مسحت مقاسات قطعة، بتاخد المقاسات الافتراضية.
     ========================================================== */

  var PRODUCTS = [
    {
      no: "101",
      name: "البدلة الكاملة",
      cat: "suits",
      price: 7500,
      desc: "جاكيت وبنطلون، صوف أو خليط، بطانة كاملة، وقصة بتتظبط على كتفك في البروفة.",
      sizes: [
        { label: "صغير", from: 55, to: 80, note: "" },
        { label: "ميديام", from: 80, to: 100, note: "" },
        { label: "لارج", from: 100, to: 120, note: "" },
        { label: "إكس لارج", from: 120, to: 140, note: "" },
        { label: "إكس إكس لارج", from: 140, to: 165, note: "" }
      ]
    },
    {
      no: "102",
      name: "الجاكيت",
      cat: "suits",
      price: 4200,
      desc: "كتف مبني أو طبيعي، وفتحات على المقاس، وبطانة كاملة تفضل مظبوطة مع الوقت.",
      sizes: [
        { label: "ميديام", from: 60, to: 80, note: "" },
        { label: "لارج", from: 80, to: 100, note: "" },
        { label: "إكس لارج", from: 100, to: 120, note: "كتف مبني" },
        { label: "إكس إكس لارج", from: 120, to: 145, note: "" }
      ]
    },
    {
      no: "103",
      name: "البنطلون",
      cat: "suits",
      price: 1900,
      desc: "قصة مستقيمة أو ضيقة، وكسر الكعب على مقاسك، وقماش بيتحمل الاستخدام اليومي.",
      sizes: [
        { label: "صغير", from: 55, to: 75, note: "" },
        { label: "ميديام", from: 75, to: 95, note: "" },
        { label: "لارج", from: 95, to: 115, note: "" },
        { label: "إكس لارج", from: 115, to: 140, note: "" }
      ]
    },
    {
      no: "104",
      name: "القميص",
      cat: "shirts",
      price: 1400,
      desc: "قطن مصري، ياقة وكفة على المقاس، وقصة ضيقة متاحة لو بتحب الشكل ده.",
      sizes: [
        { label: "صغير", from: 55, to: 75, note: "" },
        { label: "ميديام", from: 75, to: 95, note: "" },
        { label: "لارج", from: 95, to: 115, note: "قصة ضيقة متاحة" },
        { label: "إكس لارج", from: 115, to: 140, note: "" }
      ]
    },
    {
      no: "105",
      name: "العباية",
      cat: "women",
      price: 3200,
      desc: "كريب أو ساتان، وتطريز لو حبيت، وقصة واسعة مريحة بتقع ناعم.",
      sizes: [
        { label: "صغير", from: 50, to: 70, note: "" },
        { label: "ميديام", from: 70, to: 90, note: "" },
        { label: "لارج", from: 90, to: 115, note: "" },
        { label: "إكس لارج", from: 115, to: 140, note: "" }
      ]
    },
    {
      no: "106",
      name: "البدلة النسائية",
      cat: "women",
      price: 6800,
      desc: "بليزر مع بنطلون أو جيبة، قصة على المقاس، وتفاصيل على مزاجك.",
      sizes: [
        { label: "صغير", from: 50, to: 70, note: "" },
        { label: "ميديام", from: 70, to: 90, note: "" },
        { label: "لارج", from: 90, to: 115, note: "" },
        { label: "إكس لارج", from: 115, to: 140, note: "" }
      ]
    },
    {
      no: "107",
      name: "تعديل قطعة",
      cat: "alter",
      price: 250,
      desc: "تضييق، تقصير، أكتاف، أو تعديل على قطعة جاهزة عندك. السعر بيتحدد بعد المعاينة.",
      sizes: [
        { label: "تضييق بسيط", from: 50, to: 80, note: "بنشتغل على القطعة نفسها" },
        { label: "تعديل وسط", from: 80, to: 110, note: "" },
        { label: "تعديل كامل", from: 110, to: 150, note: "السعر بيتحدد بعد المعاينة" }
      ]
    }
  ];










  /* ==========================================================
     المميزات
     الأربع بلاطات اللي تحت الأقسام في الرئيسية.
     ========================================================== */

  var FEATURES = [
    { icon: "scale", title: "مقاسك بالوزن", sub: "مدى واضح من غير تخمين" },
    { icon: "hanger", title: "باترون باسمك", sub: "مش مقاس جاهز" },
    { icon: "ruler", title: "بروفة على الطبيعة", sub: "٢ أو ٣ بروفات" },
    { icon: "phone", title: "الطلب على واتساب", sub: "من غير دفع على الموقع" }
  ];










  /* ==========================================================
     الخطوات
     خطوات الطلب الأربعة اللي بتظهر في قسم الطريقة.
     ========================================================== */

  var STEPS = [
    { n: "1", title: "اختاري القطعة", text: "افتحي القطعة، اكتبي وزنك، وشوفي المقاس اللي يليق بيك." },
    { n: "2", title: "حددي مقاسك", text: "المقاس مربوط بمدى وزن، وتقدري تختاري بنفسك." },
    { n: "3", title: "ابعتي الطلب", text: "راجعي ورقة الطلب، وابعتيها كاملة على واتساب." },
    { n: "4", title: "البروفة والتسليم", text: "بنأكد السعر والميعاد، وبعدين البروفة والتسليم." }
  ];










  /* ==========================================================
     درجات الخلفية
     درجات الغامق اللي بتتوزع على مربعات القطع.
     ========================================================== */

  var TONES = [
    "background:var(--copper);color:var(--navy)",
    "background:var(--navy);color:var(--copper);box-shadow:inset 0 0 0 1px rgba(198,123,92,.32)"
  ];










  /* ==========================================================
     مفاتيح التخزين
     أسماء المفاتيح اللي بتتخزن في متصفح الزائر: السلة والوزن.
     ========================================================== */

  var STORAGE_KEY = "rafif.v3.cart";
  var WEIGHT_KEY = "rafif.v3.weight";










  /* ==========================================================
     دمج ملف البيانات
     لو فيه data.js، بياناته هي اللي بتمشي.
     لو مفيش، الموقع بيمشي بالبيانات اللي فوق.
     ========================================================== */

  var SAVED = (typeof window !== "undefined" && window.RAFIF_DATA) || null;

  if (SAVED && typeof SAVED === "object") {

    /* بيانات المحل: الاسم ورقم الواتساب والعملة والمدينة. */
    if (SAVED.shop && typeof SAVED.shop === "object") {
      Object.keys(SAVED.shop).forEach(function (key) {
        if (SAVED.shop[key] !== undefined && SAVED.shop[key] !== null) SHOP[key] = SAVED.shop[key];
      });
    }

    if (Array.isArray(SAVED.categories) && SAVED.categories.length) CATEGORIES = SAVED.categories;

    if (Array.isArray(SAVED.defaultSizes) && SAVED.defaultSizes.length) DEFAULT_SIZES = SAVED.defaultSizes;

    if (Array.isArray(SAVED.products) && SAVED.products.length) PRODUCTS = SAVED.products;


    /* أي قطعة مش ليه مقاسات خاصة بتاخد نسخة من المقاسات الافتراضية. */
    PRODUCTS.forEach(function (product) {
      if (!Array.isArray(product.sizes) || !product.sizes.length) {
        product.sizes = DEFAULT_SIZES.map(function (size) {
          return { label: size.label, from: size.from, to: size.to, note: size.note || "" };
        });
      }
    });
  }










  /* ==========================================================
     الأيقونات
     كل أيقونة عبارة عن مسار SVG واحد.
     مفيش إيموجي، عشان الشكل يبقى واحد على كل جهاز.
     ========================================================== */

  var ICONS = {
    home: "M3 10.6 12 3l9 7.6V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
    bag: "M6 8h12l1 12H5zM9 8V6.5a3 3 0 0 1 6 0V8",
    ruler: "M3 9h18v6H3zM7 9v3M11 9v3M15 9v3M19 9v3",
    camera: "M4 8h3l2-2h6l2 2h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
    chat: "M4 5h16v11H9l-5 4z",
    hanger: "M12 5a2 2 0 1 1 2 2c0 1.2-2 1.6-2 3.2M12 10.2 3.2 16h17.6z",
    shirt: "M9 3.2 4 6.2l1.6 3.6L8 8.6V21h8V8.6l2.4 1.2L20 6.2l-5-3-3 2z",
    dress: "M9 3.2h6l-1 4.2L18.5 21h-13L10 7.4z",
    scissors: "M6.5 6.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM6.5 13.1a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM8.4 9.2 20 18M8.4 14.8 20 6",
    scale: "M12 4v16M6.5 20h11M4 9.5h16M4 9.5 2 15a4 4 0 0 0 8 0L8 9.5M20 9.5 22 15a4 4 0 0 1-8 0l2-5.5",
    thread: "M5 19.5C8 16 9 11 12 9s5-1 7-4M15 5h4v4",
    phone: "M5 4h4l2 5-2.4 1.6a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
    play: "M8 5.2v13.6L19 12z",
    check: "M4 12.5 9 17.5 20 6.5",
    alert: "M12 3.2 2.2 20h19.6zM12 9.5v4.6M12 17.2h.01",
    arrow: "M20 12H5M11 6l-6 6 6 6",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    x: "M6 6l12 12M18 6L6 18",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2 21 21",
    box: "M3 8 12 3l9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"
  };










  /* ==========================================================
     أداة الأيقونة
     بترجع كود SVG جاهز للاسم اللي تطلبه.
     ========================================================== */

  function ico(name, cls) {
    var d = ICONS[name] || ICONS.box;
    var fill = (name === "play") ? "currentColor" : "none";
    return '<svg class="ico' + (cls ? " " + cls : '') + '" viewBox="0 0 24 24" fill="' + fill +
      '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="' + d + '"/></svg>';
  }










  /* ==========================================================
     اختصارات البحث
     اختصارين للبحث عن عنصر واحد أو مجموعة عناصر.
     ========================================================== */

  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }










  /* ==========================================================
     تنظيف النص
     بيمنع أي كود إنه يتنفذ لو اتكتب في اسم قطعة.
     ========================================================== */

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }










  /* ==========================================================
     الأرقام
     السعر والإجمالي بأرقام إنجليزية وبفاصلة الآلاف.
     ========================================================== */

  function money(value) {
    var n = Math.round(Number(value) || 0);
    var s = String(Math.abs(n));
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var fromEnd = s.length - i;
      out += s.charAt(i);
      if (fromEnd > 1 && fromEnd % 3 === 1) out += ",";
    }
    return (n < 0 ? "-" : "") + out;
  }

  function price(value) { return money(value) + " " + SHOP.currency; }










  /* ==========================================================
     قراءة رقم
     بيحوّل اللي في خانة الإدخال لرقم، ولو فاضي بيرجع صفر.
     ========================================================== */

  function toNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    var n = Number(String(value).replace(/[٠-٩]/g, function (d) {
      return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
    }).replace(/[,\s]/g, ""));
    return isFinite(n) ? n : null;
  }










  /* ==========================================================
     صيغة العدد
     قطعة، قطعتين، 3 قطع · بالعربي الصح.
     ========================================================== */

  function countWord(n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + " " + many;
    return n + " " + one;
  }

  function piecesWord(n) {
    if (n === 1) return "قطعة واحدة";
    if (n === 2) return "قطعتين";
    if (n >= 3 && n <= 10) return n + " قطع";
    return n + " قطعة";
  }










  /* ==========================================================
     التاريخ
     تاريخ اليوم بصيغة يوم/شهر/سنة للرسالة.
     ========================================================== */

  function dateShort() {
    var d = new Date();
    var day = d.getDate();
    var month = d.getMonth() + 1;
    return (day < 10 ? "0" + day : day) + "/" + (month < 10 ? "0" + month : month) + "/" + d.getFullYear();
  }










  /* ==========================================================
     تأخير التنفيذ
     بيستنى لحد ما الكتابة توقف قبل ما ينفذ.
     ========================================================== */

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments, self = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(self, args); }, wait);
    };
  }










  /* ==========================================================
     الرسائل القصيرة
     رسالة صغيرة بتظهر تحت الشاشة وتختفي لوحدها.
     ========================================================== */

  function toast(text, kind) {
    var box = $("#toasts");
    if (!box) return;
    var node = document.createElement("div");
    node.className = "toast";
    if (kind) node.setAttribute("data-kind", kind);
    node.textContent = text;
    box.appendChild(node);
    setTimeout(function () {
      node.style.transition = "opacity .25s, transform .25s";
      node.style.opacity = "0";
      node.style.transform = "translateY(10px)";
      setTimeout(function () { node.remove(); }, 260);
    }, 2600);
  }










  /* ==========================================================
     التخزين
     قراءة وكتابة في متصفح الزائر، من غير أي سيرفر.
     ========================================================== */

  function store(key, value) {
    try {
      if (value === undefined) {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
      localStorage.setItem(key, JSON.stringify(value));
      return value;
    } catch (e) {
      return null;
    }
  }










  /* ==========================================================
     الوصول للبيانات
     قطعة بالرقم، وقسم بالاسم، ولون المربع بالترتيب.
     ========================================================== */

  function productByNo(no) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].no === String(no)) return PRODUCTS[i];
    }
    return null;
  }

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return null;
  }

  function toneFor(index) { return TONES[index % TONES.length]; }










  /* ==========================================================
     المقاسات
     البحث عن المقاس من الوزن، والمدى، وأقرب مقاس،
     وتحديد إذا الوزن تحت أو فوق أو بين المقاسين.
     ========================================================== */

  var Sizes = {
    describe: function (size) {
      if (!size || size.from === null || size.to === null) return "";
      return "من " + size.from + " إلى " + size.to + " كجم";
    },
    coverage: function (list) {
      if (!list || !list.length) return null;
      var min = list[0].from, max = list[0].to;
      list.forEach(function (s) {
        if (s.from < min) min = s.from;
        if (s.to > max) max = s.to;
      });
      return { min: min, max: max };
    },
    find: function (list, kg) {
      if (!list || kg === null || kg === undefined) return null;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (kg >= s.from && kg < s.to) return s;
        if (i === list.length - 1 && kg === s.to) return s;
      }
      return null;
    },
    nearest: function (list, kg) {
      var best = null, bestGap = Infinity;
      (list || []).forEach(function (s) {
        var gap = kg < s.from ? s.from - kg : (kg > s.to ? kg - s.to : 0);
        if (gap < bestGap) { bestGap = gap; best = s; }
      });
      return best;
    },
    missKind: function (list, kg) {
      var cov = Sizes.coverage(list);
      if (!cov) return null;
      if (kg < cov.min) return "under";
      if (kg > cov.max) return "over";
      return null;
    }
  };










  /* ==========================================================
     السلة
     إضافة وتعديل ومسح، والحفظ في المتصفح عشان
     الطلب ميتضيعش لو الصفحة اتقفلت.
     ========================================================== */

  var Cart = {
    lines: [],

    load: function () {
      var saved = store(STORAGE_KEY);
      if (Array.isArray(saved)) {
        this.lines = saved.filter(function (l) {
          return l && l.no && l.size && l.qty > 0;
        });
      }
      return this;
    },

    save: function () {
      store(STORAGE_KEY, this.lines);
    },

    key: function (no, sizeLabel) { return no + "|" + sizeLabel; },

    add: function (product, size, qty) {
      var key = this.key(product.no, size.label);
      var existing = null;
      for (var i = 0; i < this.lines.length; i++) {
        if (this.lines[i].key === key) { existing = this.lines[i]; break; }
      }
      if (existing) {
        existing.qty = Math.min(20, existing.qty + qty);
      } else {
        this.lines.push({
          key: key,
          no: product.no,
          name: product.name,
          price: product.price,
          size: { label: size.label, from: size.from, to: size.to },
          qty: Math.min(20, Math.max(1, qty))
        });
      }
      this.save();
      return this;
    },

    setQty: function (key, qty) {
      var n = Math.max(1, Math.min(20, Math.round(Number(qty) || 1)));
      this.lines.forEach(function (line) {
        if (line.key === key) line.qty = n;
      });
      this.save();
      return this;
    },

    remove: function (key) {
      this.lines = this.lines.filter(function (line) { return line.key !== key; });
      this.save();
      return this;
    },

    clear: function () {
      this.lines = [];
      this.save();
      return this;
    },

    totals: function () {
      var count = 0, amount = 0;
      this.lines.forEach(function (line) {
        count += line.qty;
        amount += line.qty * line.price;
      });
      return { count: count, amount: amount, lines: this.lines.length };
    },

    isEmpty: function () { return this.lines.length === 0; }
  };










  /* ==========================================================
     رسالة الواتساب
     أهم دالة في الموقع: بتبني نص الرسالة اللي بتوصل للمحل.
     كل قطعة بسطرها، والمقاس، والكمية، والإجمالي.
     ========================================================== */

  function buildOrderMessage(meta) {
    var parts = [];
    var head = ["طلب جديد من موقع " + SHOP.name, "التاريخ: " + dateShort()];
    var name = (meta && meta.name ? String(meta.name).trim() : "");
    if (name) head.push("الاسم: " + name);
    parts.push(head.join("\n"));

    if (Cart.isEmpty()) {
      parts.push("مفيش قطع في الطلب.");
      return parts.join("\n\n");
    }

    var blocks = [];
    var count = 0, amount = 0;
    Cart.lines.forEach(function (line, index) {
      var rows = [];
      rows.push((index + 1) + ". " + line.name + "، رقم " + line.no);
      rows.push("المقاس: " + line.size.label + "، " + Sizes.describe(line.size));
      rows.push("الكمية: " + line.qty + " · سعر القطعة: " + money(line.price) + " " + SHOP.currency +
        " · الإجمالي: " + money(line.price * line.qty) + " " + SHOP.currency);
      blocks.push(rows.join("\n"));
      count += line.qty;
      amount += line.qty * line.price;
    });
    parts.push(blocks.join("\n\n"));

    parts.push(
      "الإجمالي: " + money(amount) + " " + SHOP.currency + "\n" +
      piecesWord(count) + "، تفصيل فقط بدون القماش."
    );

    var note = (meta && meta.note ? String(meta.note).trim() : "");
    if (note) parts.push("ملاحظة: " + note);

    parts.push([
      "محتاج مقاساتك عشان نبدأ:",
      "الطول، الوزن، محيط الصدر، محيط الوسط.",
      "ابعتهم هنا ونكمل باقي التفاصيل."
    ].join("\n"));

    return parts.join("\n\n");
  }










  /* ==========================================================
     لينك الواتساب
     بتحوّل نص الرسالة للينك wa.me.
     ========================================================== */

  function waUrl(text) {
    return "https://wa.me/" + SHOP.phone + "?text=" + encodeURIComponent(text);
  }










  /* ==========================================================
     لينك سؤال
     لينك واتساب لسؤال عام من غير طلب.
     ========================================================== */

  function contactUrl(topic) {
    var text = "السلام عليكم، " + (topic || "عايز أستفسر عن التفصيل") + " · " + SHOP.name + ".";
    return waUrl(text);
  }










  /* ==========================================================
     حالة الصفحة
     القسم المختار، البحث، القطعة المفتوحة، والكمية.
     ========================================================== */

  var state = {
    category: "all",
    search: "",
    sort: "",
    detail: null,
    detailSize: null,
    detailQty: 1,
    detailWeight: null
  };










  /* ==========================================================
     رسم الرئيسية
     الأقسام والمميزات والخطوات.
     ========================================================== */

  function renderCategories() {
    var grid = $("#catGrid");
    if (!grid) return;
    grid.innerHTML = CATEGORIES.map(function (cat) {
      var count = PRODUCTS.filter(function (p) { return p.cat === cat.id; }).length;
      return '' +
        '<button class="cat-card" type="button" data-cat="' + cat.id + '">' +
          '<span class="cat-ico">' + ico(cat.icon) + '</span>' +
          '<h3>' + esc(cat.name) + '</h3>' +
          '<p>' + esc(cat.desc) + '</p>' +
          '<span class="cat-count">' + countWord(count, "قطعة", "قطعتين", "قطع") + '</span>' +
        '</button>';
    }).join("");
  }

  function renderFeatures() {
    var grid = $("#featureGrid");
    if (!grid) return;
    grid.innerHTML = FEATURES.map(function (f) {
      return '<div class="feature"><span class="f-ico">' + ico(f.icon) + '</span><b>' + esc(f.title) + '</b><span>' + esc(f.sub) + '</span></div>';
    }).join("");
  }

  function renderSteps() {
    var grid = $("#stepsGrid");
    if (!grid) return;
    grid.innerHTML = STEPS.map(function (s) {
      return '<div class="step"><span class="s-num">' + s.n + '</span><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></div>';
    }).join("");
  }










  /* ==========================================================
     رسم المقاسات والميديا
     جدول المقاسات وبلاطات الميديا.
     ========================================================== */

  function renderSizesTable() {
    var body = $("#sizesTableBody");
    if (!body) return;
    body.innerHTML = DEFAULT_SIZES.map(function (s) {
      return '<tr data-from="' + s.from + '" data-to="' + s.to + '"><td>' + esc(s.label) + '</td><td>' + s.from + '</td><td>' + s.to + '</td></tr>';
    }).join("");
  }

  /* ==========================================================
     كارت القطعة
     كارت واحد: المربع والاسم والوصف والسعر.
     ========================================================== */

  function productCard(product, index) {
    var place = PRODUCTS.indexOf(product);
    if (place < 0) place = index;
    var cov = Sizes.coverage(product.sizes);
    var cat = categoryById(product.cat);
    var media = product.img
      ? '<img src="' + esc(product.img) + '" alt="' + esc(product.name) + '" loading="lazy">'
      : '<span class="art-ico">' + ico(cat ? cat.icon : "hanger") + '</span><span class="art-num">' + esc(product.no) + '</span>';
    return '' +
      '<article class="product-card" style="animation-delay:' + (index * 40) + 'ms">' +
        '<div class="card-media" style="' + toneFor(place) + '">' +
          media +
          (cat ? '<span class="card-badge">' + esc(cat.name) + '</span>' : '') +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(product.name) + '</h3>' +
          '<p class="card-desc">' + esc(product.desc) + '</p>' +
          '<div class="card-meta">' +
            '<span>' + product.sizes.length + ' مقاسات</span>' +
            (cov ? '<span>' + cov.min + '–' + cov.max + ' كجم</span>' : '') +
          '</div>' +
          '<div class="card-foot">' +
            '<span class="card-price">' + money(product.price) + ' <small>' + SHOP.currency + '</small></span>' +
            '<button class="card-add" type="button" data-open="' + esc(product.no) + '">اختاري المقاس</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }










  /* ==========================================================
     صفحة القطع
     بيرسم كل الكروت حسب القسم والبحث والترتيب.
     ========================================================== */

  function renderProducts() {
    var grid = $("#productGrid");
    if (!grid) return;
    var list = PRODUCTS.slice();

    if (state.category !== "all") {
      list = list.filter(function (p) { return p.cat === state.category; });
    }
    if (state.search.trim()) {
      var q = state.search.trim().toLowerCase();
      list = list.filter(function (p) {
        return (p.name + " " + p.desc + " " + p.no).toLowerCase().indexOf(q) >= 0;
      });
    }
    if (state.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === "high") list.sort(function (a, b) { return b.price - a.price; });

    grid.innerHTML = list.map(productCard).join("");
    var empty = $("#productsEmpty");
    if (empty) empty.hidden = list.length > 0;
  }










  /* ==========================================================
     شرائط الأقسام
     أزرار فلترة الأقسام فوق شبكة القطع.
     ========================================================== */

  function renderChips() {
    var box = $("#catChips");
    if (!box) return;
    var chips = [{ id: "all", name: "كل القطع", icon: "box" }].concat(CATEGORIES);
    box.innerHTML = chips.map(function (c) {
      var on = state.category === c.id;
      return '<button class="chip' + (on ? " is-active" : "") + '" type="button" data-chip="' + c.id + '" role="tab" aria-selected="' + on + '">' +
        ico(c.icon || "box") + esc(c.name) + "</button>";
    }).join("");
  }










  /* ==========================================================
     صفحة القطعة
     بيانات القطعة وقائمة المقاسات وخانة الوزن.
     ========================================================== */

  function renderDetail(no) {
    var product = productByNo(no);
    var card = $("#detailCard");
    if (!product || !card) return;

    state.detail = product;
    state.detailQty = 1;

    var savedWeight = toNumber(store(WEIGHT_KEY));
    state.detailWeight = savedWeight;
    state.detailSize = savedWeight ? Sizes.find(product.sizes, savedWeight) : null;

    var cat = categoryById(product.cat);
    var media = product.img
      ? '<img src="' + esc(product.img) + '" alt="' + esc(product.name) + '">'
      : '<span class="art-ico">' + ico(cat ? cat.icon : "hanger") + '</span><span class="art-num">' + esc(product.no) + '</span>';

    card.innerHTML = '' +
      '<div class="detail-media" style="' + toneFor(PRODUCTS.indexOf(product)) + '">' + media + '</div>' +
      '<div class="detail-info">' +
        '<div class="detail-top">' +
          (cat ? '<span class="detail-cat">' + ico(cat.icon) + esc(cat.name) + '</span>' : '') +
          '<span class="detail-no">قطعة رقم ' + esc(product.no) + '</span>' +
        '</div>' +
        '<h1>' + esc(product.name) + '</h1>' +
        '<div class="detail-price">' + money(product.price) + ' <small>' + SHOP.currency + ' · للتفصيل فقط</small></div>' +
        '<p class="detail-desc">' + esc(product.desc) + '</p>' +
        '<div class="size-block">' +
          '<div class="size-block-head"><h3>المقاسات ومدى الوزن</h3><span>' + product.sizes.length + ' مقاسات</span></div>' +
          '<div class="weight-mini">' +
            '<input id="detailWeight" type="number" inputmode="numeric" min="20" max="300" placeholder="وزنك بالكيلو" value="' + (savedWeight || "") + '">' +
            '<button type="button" id="detailWeightBtn">قولي مقاسي</button>' +
          '</div>' +
          '<div class="size-list" id="sizeList"></div>' +
          '<div id="oorBox"></div>' +
        '</div>' +
        '<div class="qty-row">' +
          '<span class="qty-label">الكمية</span>' +
          '<div class="qty">' +
            '<button type="button" data-qty="-1" aria-label="قلل">' + ico("minus") + '</button>' +
            '<span class="q-val" id="detailQtyVal">1</span>' +
            '<button type="button" data-qty="1" aria-label="زود">' + ico("plus") + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="detail-add">' +
          '<button class="btn btn-accent btn-3d" type="button" id="detailAdd">ضيفي للطلب</button>' +
          '<span class="total-hint" id="detailHint">' + price(product.price) + '</span>' +
        '</div>' +
      '</div>';

    paintSizes();
    if (savedWeight) updateOor(savedWeight);
  }










  /* ==========================================================
     اختيار المقاس
     بيعلّم على المقاس المختار وبيحط شارة مقاسك.
     ========================================================== */

  function paintSizes() {
    var list = $("#sizeList");
    var product = state.detail;
    if (!list || !product) return;
    list.innerHTML = product.sizes.map(function (size) {
      var on = state.detailSize && state.detailSize.label === size.label;
      var isMatch = state.detailWeight && Sizes.find(product.sizes, state.detailWeight) &&
        Sizes.find(product.sizes, state.detailWeight).label === size.label;
      return '' +
        '<label class="size-option' + (on ? " is-selected" : "") + '">' +
          '<input type="radio" name="size" value="' + esc(size.label) + '"' + (on ? " checked" : "") + '>' +
          '<span class="size-dot"></span>' +
          '<span class="size-text">' +
            '<b>' + esc(size.label) + (isMatch ? '<span class="size-flag">مقاسك</span>' : '') + '</b>' +
            '<span>' + Sizes.describe(size) + (size.note ? " · " + esc(size.note) : "") + '</span>' +
          '</span>' +
        '</label>';
    }).join("");
    updateDetailHint();
  }










  /* ==========================================================
     سعر الكمية
     بيحدّث السعر تحت عداد الكمية.
     ========================================================== */

  function updateDetailHint() {
    var hint = $("#detailHint");
    if (!hint || !state.detail) return;
    var total = state.detail.price * state.detailQty;
    hint.textContent = price(total);
  }










  /* ==========================================================
     تنبيه الوزن
     لو الوزن بره المدى، بيطلع تنبيه ولينك واتساب.
     ========================================================== */

  function updateOor(kg) {
    var box = $("#oorBox");
    var product = state.detail;
    if (!box || !product) return;
    if (!kg) { box.innerHTML = ""; return; }

    var match = Sizes.find(product.sizes, kg);
    if (match) { box.innerHTML = ""; return; }

    var cov = Sizes.coverage(product.sizes);
    var kind = Sizes.missKind(product.sizes, kg);
    var nearest = Sizes.nearest(product.sizes, kg);
    var text;

    var head = kind === "between" ? "وزنك بين مقاسين" : "وزنك بره مدى مقاسات القطعة دي";

    if (kind === "under") {
      text = "وزنك " + kg + " كجم، وأصغر مقاس في القطعة دي بيبدأ من " + cov.min + " كجم.";
    } else if (kind === "over") {
      text = "وزنك " + kg + " كجم، وأكبر مقاس بيوصل لـ " + cov.max + " كجم.";
    } else {
      text = "وزنك " + kg + " كجم بين المقاسين، وأقرب مقاس ليك " + (nearest ? nearest.label + " (" + Sizes.describe(nearest) + ")" : "") + ".";
    }

    var msg = "السلام عليكم، عندي استفسار عن " + product.name + "، رقم " + product.no +
      ".\nوزني: " + kg + " كجم.\nالمقاسات المتاحة: من " + cov.min + " إلى " + cov.max + " كجم.\nممكن نعرف أنسب مقاس؟";

    box.innerHTML = '' +
      '<div class="oor-box">' +
        '<b>' + head + '</b>' +
        esc(text) + ' التفصيل بيقدر يستوعب، بس محتاجين نتكلم الأول.' +
        '<a href="' + waUrl(msg) + '" target="_blank" rel="noopener">اسأل عن المقاس على واتساب ←</a>' +
      '</div>';
  }










  /* ==========================================================
     سطر الطلب
     سطر واحد في ورقة الطلب أو في المراجعة.
     ========================================================== */

  function lineHtml(line, index, mode) {
    var product = productByNo(line.no);
    var tone = toneFor(PRODUCTS.indexOf(product) >= 0 ? PRODUCTS.indexOf(product) : index);
    var media = product && product.img
      ? '<img src="' + esc(product.img) + '" alt="">'
      : '<span class="art-num">' + esc(line.no) + '</span>';
    return '' +
      '<div class="line-item" data-key="' + esc(line.key) + '">' +
        '<div class="line-thumb" style="' + tone + '">' + media + '</div>' +
        '<div class="line-main">' +
          '<h3>' + esc(line.name) + '</h3>' +
          '<div class="line-meta">رقم <b>' + esc(line.no) + '</b> · المقاس: <b>' + esc(line.size.label) + '</b> <span class="m-size">' + line.size.from + '–' + line.size.to + ' كجم</span></div>' +
          '<div class="line-meta">' + money(line.price) + ' ' + SHOP.currency + ' للقطعة</div>' +
          '<div class="line-foot">' +
            '<div class="qty">' +
              '<button type="button" data-line-qty="-1" aria-label="قلل الكمية">' + ico("minus") + '</button>' +
              '<span class="q-val">' + line.qty + '</span>' +
              '<button type="button" data-line-qty="1" aria-label="زود الكمية">' + ico("plus") + '</button>' +
            '</div>' +
            '<span class="line-price">' + money(line.price * line.qty) + ' <small>' + SHOP.currency + '</small></span>' +
            '<button class="line-remove" type="button" data-line-remove="' + esc(line.key) + '">' + ico("x") + 'حذف</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }










  /* ==========================================================
     ورقة الطلب
     بيرسم السطور والملخص، أو الحالة الفاضية.
     ========================================================== */

  function renderCart() {
    var box = $("#cartLines");
    var summary = $("#cartSummary");
    if (!box || !summary) return;

    if (Cart.isEmpty()) {
      box.innerHTML = '' +
        '<div class="cart-empty">' +
          '<img class="empty-mark" src="assets/logo-mark.png" alt="" width="56" height="56" aria-hidden="true">' +
          '<h2>ورقة الطلب فاضية</h2>' +
          '<p>اختاري قطعة، حددي مقاسك، وضيفيها هنا.</p>' +
          '<button class="btn btn-accent btn-3d" type="button" data-go="products">اختاري قطعة</button>' +
        '</div>';
      summary.innerHTML = "";
      summary.hidden = true;
      return;
    }

    summary.hidden = false;
    box.innerHTML = Cart.lines.map(function (line, i) { return lineHtml(line, i, "cart"); }).join("");
    var totals = Cart.totals();
    summary.innerHTML = '' +
      '<h2>ملخص الطلب</h2>' +
      '<div class="sum-rows">' +
        '<div class="sum-row"><span>عدد القطع</span><b>' + piecesWord(totals.count) + '</b></div>' +
        '<div class="sum-row"><span>عدد السطور</span><b>' + totals.lines + '</b></div>' +
      '</div>' +
      '<div class="sum-total"><span>الإجمالي</span><strong>' + money(totals.amount) + ' <small>' + SHOP.currency + '</small></strong></div>' +
      '<button class="btn btn-accent btn-3d btn-block" type="button" data-go="review">التالي: مراجعة الطلب ←</button>' +
      '<p class="sum-note">الأسعار للتفصيل فقط، والسعر النهائي بيتأكد على واتساب.</p>';
  }










  /* ==========================================================
     المراجعة
     آخر خطوة قبل الإرسال: راجع وبعدين ابعت.
     ========================================================== */

  function renderReview() {
    var box = $("#reviewLines");
    var summary = $("#reviewSummary");
    if (!box || !summary) return;

    if (Cart.isEmpty()) {
      box.innerHTML = '' +
        '<div class="cart-empty">' +
          '<img class="empty-mark" src="assets/logo-mark.png" alt="" width="56" height="56" aria-hidden="true">' +
          '<h2>مفيش حاجة تتبعت</h2>' +
          '<p>ورقة الطلب فاضية. اختاري قطعة الأول.</p>' +
          '<button class="btn btn-accent btn-3d" type="button" data-go="products">اختاري قطعة</button>' +
        '</div>';
      summary.innerHTML = "";
      summary.hidden = true;
      return;
    }

    summary.hidden = false;
    box.innerHTML = Cart.lines.map(function (line, i) { return lineHtml(line, i, "review"); }).join("");

    var totals = Cart.totals();
    var savedName = store("rafif.v3.name") || "";
    var savedNote = store("rafif.v3.note") || "";

    summary.innerHTML = '' +
      '<h2>ملخص الطلب</h2>' +
      '<div class="sum-rows">' +
        '<div class="sum-row"><span>عدد القطع</span><b>' + piecesWord(totals.count) + '</b></div>' +
      '</div>' +
      '<div class="sum-total"><span>الإجمالي</span><strong>' + money(totals.amount) + ' <small>' + SHOP.currency + '</small></strong></div>' +
      '<div class="sum-fields">' +
        '<label for="orderName">اسمك (اختياري)</label>' +
        '<input id="orderName" type="text" maxlength="60" placeholder="اسمك" value="' + esc(savedName) + '">' +
        '<label for="orderNote">ملاحظة (اختياري)</label>' +
        '<textarea id="orderNote" maxlength="400" placeholder="المناسبة، ميعاد محتاجه، أي تفاصيل">' + esc(savedNote) + '</textarea>' +
      '</div>' +
      '<a class="btn btn-wa btn-3d btn-block" id="sendWa" href="#" target="_blank" rel="noopener">' + ico("phone") + 'أرسل الطلب على واتساب</a>' +
      '<p class="sum-note">الرسالة بتتفتح في واتساب وانت اللي بتبعتها. مفيش دفع على الموقع.</p>' +
      '<details class="preview-toggle">' +
        '<summary>شوف الرسالة قبل ما تبعتها</summary>' +
        '<div class="wa-preview"><pre id="waPreview"></pre></div>' +
      '</details>';

    refreshMessage();
  }










  /* ==========================================================
     معاينة الرسالة
     بيحدّث نص الرسالة اللي بتظهر قبل الإرسال.
     ========================================================== */

  function refreshMessage() {
    var link = $("#sendWa");
    var preview = $("#waPreview");
    if (!link) return;
    var meta = {
      name: $("#orderName") ? $("#orderName").value : "",
      note: $("#orderNote") ? $("#orderNote").value : ""
    };
    var text = buildOrderMessage(meta);
    link.setAttribute("href", Cart.isEmpty() ? "#cart" : waUrl(text));
    if (Cart.isEmpty()) link.setAttribute("aria-disabled", "true");
    else link.removeAttribute("aria-disabled");
    if (preview) preview.textContent = text;
  }










  /* ==========================================================
     عداد السلة
     بيحدّث الرقم على أيقونة السلة والشريط السفلي.
     ========================================================== */

  function updateCartUI() {
    var totals = Cart.totals();
    var count = $("#cartCount");
    var bar = $("#cartBar");
    var label = $("#cbLabel");
    var total = $("#cbTotal");
    var view = currentView();

    if (count) {
      count.textContent = String(totals.count);
      count.setAttribute("data-empty", totals.count ? "false" : "true");
    }
    if (total) total.textContent = money(totals.amount) + " " + SHOP.currency;
    if (label) label.textContent = "ورقة الطلب · " + piecesWord(totals.count);
    if (bar) {
      var show = totals.count > 0 && view !== "cart" && view !== "review";
      bar.setAttribute("data-open", show ? "true" : "false");
    }
  }










  /* ==========================================================
     حركة العداد
     حركة صغيرة على العداد لما تضيف قطعة.
     ========================================================== */

  function bumpCart() {
    var count = $("#cartCount");
    if (!count) return;
    count.classList.remove("bump");
    void count.offsetWidth;
    count.classList.add("bump");
  }










  /* ==========================================================
     التنقل
     أسماء الصفحات والصفحة الحالية.
     ========================================================== */

  var VIEWS = ["home", "products", "detail", "sizes", "contact", "cart", "review"];
  var current = "home";

  var TITLES = {
    home: "رفيف · بيت تفصيل في الإسكندرية",
    products: "القطع · رفيف",
    detail: "تفاصيل القطعة · رفيف",
    sizes: "المقاسات · رفيف",
    contact: "تواصل · رفيف",
    cart: "ورقة الطلب · رفيف",
    review: "مراجعة الطلب · رفيف"
  };










  /* ==========================================================
     الصفحة الحالية
     بيعرف إحنا فين، وبيعلّم على اللينك النشط في الشريط.
     ========================================================== */

  function currentView() { return current; }

  function setActiveNav(name) {
    $$(".nav-link").forEach(function (link) {
      var go = link.getAttribute("data-go");
      var on = go === name || (name === "detail" && go === "products");
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }










  /* ==========================================================
     عنوان التاب
     كل صفحة ليها عنوان في تاب المتصفح.
     ========================================================== */

  function setTitle(name) {
    var title = TITLES[name] || TITLES.home;
    if (name === "detail" && state.detail) title = state.detail.name + " · رفيف";
    document.title = title;
  }










  /* ==========================================================
     إظهار صفحة
     بيظهر صفحة واحدة بس ويخفي الباقي، ويعلّم على الصفحة
     في الشريط وفي وسم body.
     ========================================================== */

  function showView(name) {
    VIEWS.forEach(function (v) {
      var node = document.getElementById("view-" + v);
      if (node) node.classList.toggle("is-active", v === name);
    });
    current = name;
    document.body.setAttribute("data-page", name);
    setActiveNav(name);
    setTitle(name);
    revealNow();
  }

  function revealNow() {
    var view = document.getElementById("view-" + current);
    if (!view) return;
    $$(".reveal", view).forEach(function (n) { n.classList.add("is-in"); });
  }










  /* ==========================================================
     التوجيه
     بينقل بين الصفحات ويغيّر العنوان في شريط المتصفح،
     عشان كل صفحة يبقى ليها لينك لوحدها.
     ========================================================== */

  function navigate(view, opts) {
    opts = opts || {};
    if (view === "detail") {
      var no = opts.no || (state.detail && state.detail.no);
      if (!no) view = "products";
    }

    if (view === "products") renderProducts();
    if (view === "cart") renderCart();
    if (view === "review") renderReview();
    if (view === "detail") renderDetail(no);

    showView(view);
    updateCartUI();

    var hash = "#" + view + (view === "detail" ? "/" + no : "");
    if (location.hash !== hash) {
      history.pushState({ view: view }, "", hash);
    }
    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: opts.instant ? "auto" : "smooth" });
    }
    closeMenu();
  }










  /* ==========================================================
     من العنوان
     بيقرا الصفحة من اللينك، عشان أي لينك أو تحديث للصفحة
     يفتح على نفس الصفحة.
     ========================================================== */

  function routeFromHash(instant) {
    var hash = (location.hash || "#home").replace(/^#/, "");
    var parts = hash.split("/");
    var view = parts[0];

    if (view === "detail" && parts[1]) {
      renderDetail(parts[1]);
      showView("detail");
      updateCartUI();
      if (!instant) window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (VIEWS.indexOf(view) < 0) view = "home";
    if (view === "products") renderProducts();
    if (view === "cart") renderCart();
    if (view === "review") renderReview();
    showView(view);
    updateCartUI();
    if (!instant) window.scrollTo({ top: 0, behavior: "auto" });
  }










  /* ==========================================================
     المنيو
     فتح وقفل منيو الموبايل.
     ========================================================== */

  function closeMenu() {
    var links = $("#navLinks");
    var btn = $("#menuBtn");
    if (links) links.classList.remove("is-open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function initMenu() {
    var btn = $("#menuBtn");
    var links = $("#navLinks");
    if (!btn || !links) return;
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (event) {
      if (!links.contains(event.target) && !btn.contains(event.target)) closeMenu();
    });
  }










  /* ==========================================================
     شريط التقدم
     بيتحرك مع السكرول، وبيظهر العناصر وهي داخلة.
     ========================================================== */

  function initScrollProgress() {
    var bar = $("#scrollProgress");
    if (!bar) return;
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (n) { io.observe(n); });
  }










  /* ==========================================================
     أحداث الشريط
     اللينكات والسلة والمنيو.
     ========================================================== */

  function initNavEvents() {
    document.addEventListener("click", function (event) {
      var go = event.target.closest("[data-go]");
      if (go) {
        event.preventDefault();
        navigate(go.getAttribute("data-go"));
        return;
      }

      var chip = event.target.closest("[data-chip]");
      if (chip) {
        state.category = chip.getAttribute("data-chip");
        renderChips();
        renderProducts();
        return;
      }

      var cat = event.target.closest("[data-cat]");
      if (cat) {
        state.category = cat.getAttribute("data-cat");
        renderChips();
        renderProducts();
        navigate("products");
        return;
      }

      var open = event.target.closest("[data-open]");
      if (open) {
        navigate("detail", { no: open.getAttribute("data-open") });
        return;
      }

      var wa = event.target.closest("[data-wa-topic]");
      if (wa) {
        event.preventDefault();
        window.open(contactUrl(wa.getAttribute("data-wa-topic")), "_blank", "noopener");
        return;
      }

      var cartBtn = event.target.closest("#cartBtn");
      if (cartBtn) {
        navigate("cart");
        return;
      }
    });
  }










  /* ==========================================================
     البحث والفلاتر
     الكتابة في البحث، واختيار القسم، والترتيب.
     ========================================================== */

  function initProductsFilters() {
    var search = $("#searchInput");
    var sort = $("#sortSelect");
    if (search) {
      search.addEventListener("input", debounce(function () {
        state.search = search.value;
        renderProducts();
      }, 180));
    }
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderProducts();
      });
    }
  }










  /* ==========================================================
     خانة الوزن
     حساب المقاس من الوزن في الرئيسية.
     ========================================================== */

  function initSizesTool() {
    var input = $("#weightInput");
    var btn = $("#weightCheck");
    var result = $("#weightResult");
    if (!input || !result) return;

    var saved = toNumber(store(WEIGHT_KEY));
    if (saved) {
      input.value = saved;
      checkWeight(saved, false);
    }

    function checkWeight(kg, scroll) {
      if (!kg) {
        result.removeAttribute("data-kind");
        result.innerHTML = '<span class="wr-icon">' + ico("scale") + '</span><span class="wr-text">اكتب وزنك وهنقولك المقاس المناسب من المدى الافتراضي.</span>';
        $$("#sizesTableBody tr").forEach(function (tr) { tr.classList.remove("is-hit"); });
        return;
      }
      var match = Sizes.find(DEFAULT_SIZES, kg);
      if (match) {
        result.setAttribute("data-kind", "hit");
        result.innerHTML = '<span class="wr-icon">' + ico("check") + '</span><span class="wr-text">مقاسك: <b>' + esc(match.label) +
          '</b> (' + Sizes.describe(match) + ')</span>';
        $$("#sizesTableBody tr").forEach(function (tr) {
          tr.classList.toggle("is-hit", Number(tr.getAttribute("data-from")) === match.from);
        });
      } else {
        var cov = Sizes.coverage(DEFAULT_SIZES);
        var kind = Sizes.missKind(DEFAULT_SIZES, kg);
        var why = kind === "under"
          ? "أصغر مقاس بيبدأ من " + cov.min + " كجم."
          : "أكبر مقاس بيوصل لـ " + cov.max + " كجم.";
        result.setAttribute("data-kind", "miss");
        result.innerHTML = '<span class="wr-icon">' + ico("alert") + '</span><span class="wr-text">وزنك ' + kg +
          ' كجم مش داخل في المدى الافتراضي. ' + why +
          ' <a href="' + contactUrl("وزني " + kg + " كجم وعايز أعرف المقاس المناسب") +
          '" target="_blank" rel="noopener" style="font-weight:800;text-decoration:underline">كلمنا على واتساب ←</a></span>';
        $$("#sizesTableBody tr").forEach(function (tr) { tr.classList.remove("is-hit"); });
      }
      if (scroll !== false) store(WEIGHT_KEY, kg);
    }

    function read() {
      var kg = toNumber(input.value);
      checkWeight(kg, true);
    }

    if (btn) btn.addEventListener("click", read);
    input.addEventListener("input", debounce(read, 350));
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); read(); }
    });
  }










  /* ==========================================================
     أحداث القطعة
     اختيار المقاس والكمية والإضافة للسلة.
     ========================================================== */

  function initDetailEvents() {
    document.addEventListener("click", function (event) {
      var sizeOpt = event.target.closest(".size-option");
      if (sizeOpt && $("#sizeList") && $("#sizeList").contains(sizeOpt)) {
        var label = sizeOpt.querySelector("input").value;
        var product = state.detail;
        if (!product) return;
        product.sizes.forEach(function (s) {
          if (s.label === label) state.detailSize = s;
        });
        paintSizes();
        return;
      }

      var qtyBtn = event.target.closest("[data-qty]");
      if (qtyBtn) {
        var delta = Number(qtyBtn.getAttribute("data-qty"));
        state.detailQty = Math.max(1, Math.min(20, state.detailQty + delta));
        var val = $("#detailQtyVal");
        if (val) val.textContent = String(state.detailQty);
        updateDetailHint();
        return;
      }

      var weightBtn = event.target.closest("#detailWeightBtn");
      if (weightBtn) {
        var input = $("#detailWeight");
        var kg = toNumber(input ? input.value : "");
        state.detailWeight = kg;
        if (kg) {
          store(WEIGHT_KEY, kg);
          var match = Sizes.find(state.detail.sizes, kg);
          if (match) {
            state.detailSize = match;
            toast("مقاسك: " + match.label + " (" + Sizes.describe(match) + ")", "ok");
          } else {
            state.detailSize = null;
            toast("وزنك مش داخل في مقاسات القطعة دي", "err");
          }
        }
        paintSizes();
        updateOor(kg);
        return;
      }

      var addBtn = event.target.closest("#detailAdd");
      if (addBtn) {
        if (!state.detail) return;
        if (!state.detailSize) {
          toast("اختاري المقاس الأول", "err");
          var list = $("#sizeList");
          if (list) list.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        Cart.add(state.detail, state.detailSize, state.detailQty);
        toast("تمت إضافة " + state.detail.name + " (" + state.detailSize.label + ")", "ok");
        bumpCart();
        updateCartUI();
        return;
      }
    });

    document.addEventListener("input", function (event) {
      if (event.target && event.target.id === "detailWeight") {
        var kg = toNumber(event.target.value);
        state.detailWeight = kg;
        updateOor(kg);
      }
    });
  }










  /* ==========================================================
     أحداث الطلب
     تعديل الكمية والمسح والإرسال.
     ========================================================== */

  function initCartEvents() {
    document.addEventListener("click", function (event) {
      var qtyBtn = event.target.closest("[data-line-qty]");
      if (qtyBtn) {
        var item = qtyBtn.closest(".line-item");
        var key = item.getAttribute("data-key");
        var line = Cart.lines.filter(function (l) { return l.key === key; })[0];
        if (!line) return;
        Cart.setQty(key, line.qty + Number(qtyBtn.getAttribute("data-line-qty")));
        if (current === "cart") renderCart();
        if (current === "review") renderReview();
        updateCartUI();
        return;
      }

      var removeBtn = event.target.closest("[data-line-remove]");
      if (removeBtn) {
        Cart.remove(removeBtn.getAttribute("data-line-remove"));
        if (current === "cart") renderCart();
        if (current === "review") renderReview();
        updateCartUI();
        toast("اتشالت من ورقة الطلب");
        return;
      }
    });

    document.addEventListener("input", function (event) {
      if (event.target.id === "orderName") {
        store("rafif.v3.name", event.target.value);
        refreshMessage();
      }
      if (event.target.id === "orderNote") {
        store("rafif.v3.note", event.target.value);
        refreshMessage();
      }
    });

    document.addEventListener("click", function (event) {
      var send = event.target.closest("#sendWa");
      if (!send) return;
      if (Cart.isEmpty()) {
        event.preventDefault();
        toast("ورقة الطلب فاضية", "err");
        return;
      }
      toast("بنفتح واتساب…", "ok");
    });
  }










  /* ==========================================================
     أحداث العرض
     الإغلاق بالضغط على الخلفية أو زر إسكيب.
     ========================================================== */

  function initLightbox() {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  function initContactLinks() {
    var link = $("#contactWa");
    if (link) link.setAttribute("href", contactUrl("عايز أستفسر عن التفصيل"));
    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initRouter() {
    window.addEventListener("popstate", function () { routeFromHash(false); });
    window.addEventListener("hashchange", function () { routeFromHash(false); });
  }


  function init() {
    Cart.load();

    renderCategories();
    renderFeatures();
    renderSteps();
    renderSizesTable();
    renderChips();
    renderProducts();
    renderCart();
    renderReview();

    initNavEvents();
    initProductsFilters();
    initSizesTool();
    initDetailEvents();
    initCartEvents();
    initLightbox();
    initContactLinks();
    initMenu();
    initScrollProgress();
    initReveal();
    initRouter();

    routeFromHash(true);
    updateCartUI();

    document.documentElement.setAttribute("data-ready", "true");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }










  /* ==========================================================
     واجهة للاختبار
     كل الدوال المهمة متاحة من الكونسول عشان تقدر تجرب بسرعة:
     Rafif.products وRafif.cart وRafif.buildOrderMessage.
     ========================================================== */

  window.Rafif = {
    products: PRODUCTS,
    cart: Cart,
    sizes: Sizes,
    buildOrderMessage: buildOrderMessage,
    navigate: navigate
  };
})();
