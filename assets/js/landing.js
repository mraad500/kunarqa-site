/* ═══════════════════════════════════════════════════════════════════════════
   kunarqa.com — محرك المشاهد (CALM FUTURISM)

   ثلاثة انظمة، حلقة رسم واحدة:

   1) الابتسامة الحية — SVG واحد في طبقة ثابتة، له اطار مفتاحي لكل مشهد
      (موضع/حجم/شفافية/انحناء/ثخن). التمرير يمزج بين الاطارات بمزامنة
      مخمدة بطيئة، فتسافر العلامة عبر الصفحة ككائن واحد: صغيرة تتنفس في
      الافتتاح، تنسحب في الفكرة، حضور خافت خلف المنتج، ضخمة شفافة في
      الوعد، توقيع في الهوية. التنفس بايقاع الجهاز نفسه: 0.98→1.03 على
      2800ms (المصدر: AntidoteScreen.kt:79). الانحناء يتنفس معه بخفة،
      والمؤشر يضيف انزياحا محدودا.

   2) السطح الضوئي — كانفس بنصف الدقة (الكلفة ربع، والتدرجات الناعمة لا
      تُظهر الفرق) يرسم عاجيا مضاء ببرك ضوء بطيئة، والوانه تنزلق مع
      التمرير: عاجي → نعناع (الفكرة) → عاجي متوازن مع نبض حي (المنتج) →
      بيج دافئ (الوعد) → عاجي ساكن. على سطح فاتح البرك تُرسم multiply
      (تصبغ ولا تغسل — lighter يغسل الفاتح الى الابيض).

   3) الكشف — IntersectionObserver يضيف .shown للمشهد؛ الانتقالات CSS.

   prefers-reduced-motion: لا طبقة حية، لا حلقة رسم — سواكن SVG وحقل يُرسم
   مرة واحدة. بلا JS: كل المحتوى ظاهر (قاعدة html:not(.js) في CSS).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* ── الكشف عند التمرير (يشتغل بالوضعين) ─────────────────────────────── */
  var scenes = ["open", "idea", "product", "promise", "identity", "founder"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("shown");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.22 }
    );
    scenes.forEach(function (s) { io.observe(s); });
  } else {
    scenes.forEach(function (s) { s.classList.add("shown"); });
  }

  if (reduced) {
    doc.classList.add("static");
    paintStaticField();
    return;
  }
  doc.classList.add("live");

  /* ── ادوات ──────────────────────────────────────────────────────────── */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerp3(a, b, t) {
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  }
  function rgba(c, a) {
    return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")";
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* ── الابتسامة الحية ────────────────────────────────────────────────── */
  var smile = document.getElementById("smile");
  var smilePath = document.getElementById("smile-path");
  var slotHero = document.getElementById("slot-hero");
  var slotIdentity = document.getElementById("slot-identity");
  var BASE_W = 320; /* عرض الـSVG في CSS — الاطارات تتحجم نسبة اليه */

  /* هندسة مخزنة، تُحدّث عند تغيير القياس فقط */
  var vw = 0, vh = 0;
  var slots = { hero: { cy: 0, w: 0 }, identity: { cy: 0, w: 0 } };
  var sceneCenters = [];

  function cacheGeometry() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    var sy = window.scrollY;
    [ [slotHero, "hero"], [slotIdentity, "identity"] ].forEach(function (p) {
      var r = p[0].getBoundingClientRect();
      slots[p[1]].cy = r.top + sy + r.height / 2; /* احداثيات صفحة */
      slots[p[1]].w = r.width;
    });
    sceneCenters = scenes.map(function (s) {
      var r = s.getBoundingClientRect();
      return r.top + sy + r.height / 2;
    });
  }

  /* اطار مفتاحي لكل مشهد: العرض المطلوب px، الشفافية، انحناء نقطة التحكم،
     ثخن الخط (بوحدات viewBox)، ومرساة الموضع (فتحة صفحة او مركز المنظور) */
  function keyframe(i) {
    switch (i) {
      case 0: return { w: slots.hero.w, o: 1, cy: 50, sw: 6, anchor: "hero", dy: 0 };
      case 1: return { w: Math.min(vw * 0.5, 460), o: 0, cy: 46, sw: 6, anchor: "view", dy: -vh * 0.1 };
      case 2: return { w: vw * 0.95, o: 0.05, cy: 50, sw: 5, anchor: "view", dy: 0 };
      case 3: return { w: Math.min(vw * 1.5, 1900), o: 0.07, cy: 54, sw: 4.4, anchor: "view", dy: 0 };
      case 4: return { w: slots.identity.w, o: 1, cy: 50, sw: 6, anchor: "identity", dy: 0 };
      default: return { w: slots.identity.w, o: 0, cy: 50, sw: 6, anchor: "identity", dy: 0 };
    }
  }

  /* موضع المرساة في احداثيات المنظور اللحظية */
  function anchorY(kf, sy) {
    if (kf.anchor === "hero") return slots.hero.cy - sy;
    if (kf.anchor === "identity") return slots.identity.cy - sy;
    return vh / 2 + kf.dy;
  }

  /* تقدم مستمر عبر المشاهد: 0..5 حسب مركز المنظور */
  function sceneProgress(sy) {
    var cv = sy + vh / 2;
    if (cv <= sceneCenters[0]) return 0;
    var last = sceneCenters.length - 1;
    if (cv >= sceneCenters[last]) return last;
    for (var i = 0; i < last; i++) {
      if (cv < sceneCenters[i + 1]) {
        return i + (cv - sceneCenters[i]) / (sceneCenters[i + 1] - sceneCenters[i]);
      }
    }
    return last;
  }

  /* حالة مخمدة — الحركة بطيئة وواثقة، بلا قفزات */
  var cur = { y: -1, scale: 1, o: 1, cy: 50, sw: 6 };
  var px = 0, py = 0, tx = 0, ty = 0; /* مؤشر مخمد */

  var finePointer = window.matchMedia("(pointer: fine)").matches;
  if (finePointer) {
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / vw - 0.5) * 2;
      ty = (e.clientY / vh - 0.5) * 2;
    }, { passive: true });
  }

  function drawSmile(t, p, sy) {
    var i = Math.floor(p);
    var f = p - i;
    var a = keyframe(i);
    var b = keyframe(Math.min(i + 1, 5));

    var target = {
      y: lerp(anchorY(a, sy), anchorY(b, sy), f),
      scale: lerp(a.w, b.w, f) / BASE_W,
      o: lerp(a.o, b.o, f),
      cy: lerp(a.cy, b.cy, f),
      sw: lerp(a.sw, b.sw, f),
    };

    if (cur.y < 0) { cur.y = target.y; } /* اول اطار: بلا انزلاق افتتاحي */
    var k = 0.085;
    cur.y += (target.y - cur.y) * k;
    cur.scale += (target.scale - cur.scale) * k;
    cur.o += (target.o - cur.o) * k;
    cur.cy += (target.cy - cur.cy) * k;
    cur.sw += (target.sw - cur.sw) * k;

    px += (tx - px) * 0.05;
    py += (ty - py) * 0.05;

    /* التنفس: ايقاع الجهاز 0.98→1.03 على 2800ms ذهابا وايابا (دورة 5600) */
    var breath = 1.005 + 0.025 * Math.sin((t * Math.PI * 2) / 5600);
    /* الانحناء يتنفس معه بخفة، والمؤشر يضيف اقل من درجة */
    var cy = cur.cy + 1.1 * Math.sin((t * Math.PI * 2) / 5600 + 1.1) + py * 0.9;

    var dx = px * 7;
    var dy = cur.y - vh / 2 + py * 5;

    smile.style.opacity = cur.o.toFixed(3);
    smile.style.transform =
      "translate(-50%,-50%) translate3d(" + dx.toFixed(2) + "px," +
      dy.toFixed(2) + "px,0) scale(" + (cur.scale * breath).toFixed(4) + ")";
    smilePath.setAttribute("d", "M10 12 Q50 " + cy.toFixed(2) + " 90 12");
    smilePath.setAttribute("stroke-width", cur.sw.toFixed(2));
  }

  /* ── السطح الضوئي ───────────────────────────────────────────────────── */
  var IVORY_HI = [253, 250, 242], MINT = [200, 255, 232], BEIGE = [246, 216, 166];
  var WARM = [255, 252, 244];

  /* لكل مشهد: [قلب السطح، حافته] + بركتا ضوء [لون، شفافية، ازاحة x,y، نصف قطر] */
  var BASES = [
    [[253, 250, 242], [239, 234, 219]],
    [[247, 251, 243], [227, 240, 228]],
    [[252, 248, 236], [236, 234, 221]],
    [[251, 243, 226], [239, 227, 201]],
    [[253, 250, 242], [238, 235, 222]],
    [[251, 247, 236], [236, 233, 220]],
  ];
  var POOLS = [
    [ [BEIGE, 0.09, -0.16, -0.06, 0.62], [WARM, 0.10, 0.18, 0.10, 0.50] ],
    [ [MINT, 0.15, -0.12, -0.10, 0.66], [MINT, 0.09, 0.20, 0.14, 0.52] ],
    [ [MINT, 0.07, -0.18, 0.08, 0.60], [BEIGE, 0.08, 0.16, -0.10, 0.55] ],
    [ [BEIGE, 0.15, -0.10, -0.12, 0.70], [BEIGE, 0.08, 0.18, 0.12, 0.55] ],
    [ [BEIGE, 0.05, -0.14, -0.04, 0.60], [MINT, 0.05, 0.16, 0.08, 0.55] ],
    [ [WARM, 0.08, 0.0, -0.10, 0.60], [BEIGE, 0.04, 0.10, 0.10, 0.50] ],
  ];

  var field = document.getElementById("field");
  var fctx = field.getContext("2d");
  var buf = document.createElement("canvas");
  var bctx = buf.getContext("2d");
  var FIELD_SCALE = 0.5;
  var bW = 0, bH = 0;

  function sizeField() {
    field.width = Math.round(vw * DPR);
    field.height = Math.round(vh * DPR);
    bW = Math.max(1, Math.round(vw * FIELD_SCALE));
    bH = Math.max(1, Math.round(vh * FIELD_SCALE));
    buf.width = bW;
    buf.height = bH;
    bctx.setTransform(FIELD_SCALE, 0, 0, FIELD_SCALE, 0, 0);
  }

  function drawField(t, p) {
    var i = Math.floor(p);
    var f = p - i;
    var j = Math.min(i + 1, 5);

    var top = lerp3(BASES[i][0], BASES[j][0], f);
    var edge = lerp3(BASES[i][1], BASES[j][1], f);

    bctx.globalCompositeOperation = "source-over";
    var g = bctx.createRadialGradient(
      vw / 2, vh * 0.44, 0, vw / 2, vh * 0.44, Math.max(vw, vh) * 0.8
    );
    g.addColorStop(0, rgba(top, 1));
    g.addColorStop(1, rgba(edge, 1));
    bctx.fillStyle = g;
    bctx.fillRect(0, 0, vw, vh);

    /* نبض «النظام الحي» — يظهر فقط قرب مشهد المنتج */
    var alive = clamp(1 - Math.abs(p - 2), 0, 1);
    var pulse = 1 + alive * 0.3 * Math.sin((t * Math.PI * 2) / 6000);

    bctx.globalCompositeOperation = "multiply";
    for (var n = 0; n < 2; n++) {
      var A = POOLS[i][n], B = POOLS[j][n];
      var c = lerp3(A[0], B[0], f);
      var al = lerp(A[1], B[1], f) * pulse;
      var ox = lerp(A[2], B[2], f) + Math.sin(t * 0.00010 + n * 2.1) * 0.05;
      var oy = lerp(A[3], B[3], f) + Math.cos(t * 0.00008 + n * 1.3) * 0.05;
      var r = lerp(A[4], B[4], f) * Math.max(vw, vh);
      var x = vw / 2 + ox * vw + px * (10 + n * 8);
      var y = vh / 2 + oy * vh + py * (8 + n * 6);
      var pg = bctx.createRadialGradient(x, y, 0, x, y, r);
      pg.addColorStop(0, rgba(c, al));
      pg.addColorStop(0.55, rgba(c, al * 0.24));
      pg.addColorStop(1, rgba(c, 0));
      bctx.fillStyle = pg;
      bctx.fillRect(0, 0, vw, vh);
    }
    bctx.globalCompositeOperation = "source-over";

    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.imageSmoothingEnabled = true;
    fctx.drawImage(buf, 0, 0, bW, bH, 0, 0, field.width, field.height);
  }

  /* وضع السكون: حقل يُرسم مرة واحدة بلا حلقة */
  function paintStaticField() {
    var f2 = document.getElementById("field");
    if (!f2) return;
    var c2 = f2.getContext("2d");
    var w = window.innerWidth, h = window.innerHeight;
    f2.width = w; f2.height = h;
    var g2 = c2.createRadialGradient(w / 2, h * 0.44, 0, w / 2, h * 0.44, Math.max(w, h) * 0.8);
    g2.addColorStop(0, "#fdfaf2");
    g2.addColorStop(1, "#efeadb");
    c2.fillStyle = g2;
    c2.fillRect(0, 0, w, h);
  }

  /* ── الحلقة ─────────────────────────────────────────────────────────── */
  var t0 = null;
  var running = true;

  function frame(now) {
    if (t0 === null) t0 = now;
    var t = now - t0;
    var sy = window.scrollY;
    var p = sceneProgress(sy);
    drawField(t, p);
    drawSmile(t, p, sy);
    if (running) requestAnimationFrame(frame);
  }

  function onResize() {
    cacheGeometry();
    sizeField();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
    } else if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  });

  window.addEventListener("resize", onResize);
  /* الخطوط تغير ارتفاعات المشاهد — نعيد القياس بعد تحميلها */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResize);
  }

  onResize();
  requestAnimationFrame(frame);
})();
