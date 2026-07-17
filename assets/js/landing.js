/* ═══════════════════════════════════════════════════════════════════════════
   kunarqa.com — العلامة الحيّة (نهار)

   الشعار منحنى بيزييه تربيعي واحد: M10 12 Q50 50 90 12 داخل viewBox 100×46 —
   وهو حرفيا SalamPaths.SMILE المرسوم على الجهاز. هنا يُرسم على canvas ليقدر
   يتنفّس ويشعّ.

   قرارات مأخوذة من الكود الحي لا مخترعة:
   · التنفّس 0.98 → 1.03 على 2800ms          (AntidoteScreen.kt:79)
   · تدرّج السطح F8EEDF → F1E8DA → E9EDE4     (AntidoteScreen.kt:60)
   · الصدى تمريرات الفا **بلا blur**           (AiqoSmile.kt — قرار اداء صريح
     لتنسر G5 عند 120Hz؛ نلتزم به هنا ايضا)

   فرق جوهري عن سطح الليل: هناك يُبنى الوهج بتركيب `lighter` (يضيف ضوءا الى
   الاسود). على سطح فاتح هذا يغسل كل شي الى الابيض — فالصدى هنا `multiply`:
   يعمّق السطح بدل ان يضيئه. نفس اللغة، رياضيات معكوسة.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* المنحنى بوحدات viewBox، منسوبة الى مركز صندوقه (50, 21.5) — فالتكبير
     يحصل حول مركز العلامة البصري لا حول ركن الـviewBox. */
  var X0 = -40, Y0 = -9.5;   // الطرف الايسر  (10, 12)
  var CX = 0,   CY = 28.5;   // نقطة التحكم   (50, 50)
  var X1 = 40,  Y1 = -9.5;   // الطرف الايمن  (90, 12)
  var FLAT_CY = -9.5;        // خط مستقيم: نقطة التحكم بمستوى الطرفين
  var STROKE_U = 4;          // ثخن الخط بوحدات viewBox (وتر 80 → نسبة 0.05)

  var INK = [62, 58, 51];    // #3E3A33 — حبر النهار
  var GOLD = [198, 160, 95]; // #C6A05F — لكنة النهار
  var SAGE = [159, 187, 160];// #9FBBA0

  function rgba(c, a) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }

  /* ── العلامة ─────────────────────────────────────────────────────────── */
  var mark = document.getElementById("mark");
  var mctx = mark && mark.getContext("2d");
  var mW = 0, mH = 0, unit = 0;

  function sizeMark() {
    var r = mark.getBoundingClientRect();
    mW = r.width;
    mH = r.height;
    mark.width = Math.round(mW * DPR);
    mark.height = Math.round(mH * DPR);
    mctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    unit = (mW * 0.62) / 80; // الوتر = 62% من عرض الكانفس، والباقي فسحة للصدى
  }

  function curve(ctx, cx, cy, u, k, ctrlY) {
    ctx.beginPath();
    ctx.moveTo(cx + X0 * u * k, cy + Y0 * u * k);
    ctx.quadraticCurveTo(
      cx + CX * u * k, cy + ctrlY * u * k,
      cx + X1 * u * k, cy + Y1 * u * k
    );
  }

  function drawMark(t, bloom) {
    var cx = mW / 2, cy = mH / 2;
    var ctrlY = FLAT_CY + (CY - FLAT_CY) * bloom;

    mctx.clearRect(0, 0, mW, mH);
    mctx.lineCap = "round";
    mctx.lineJoin = "round";

    // التنفّس: نفس مدى وايقاع الجهاز (0.98→1.03، 2800ms، ذهابا وايابا)
    var breath = reduced
      ? 1
      : 0.98 + 0.05 * (0.5 - 0.5 * Math.cos((t / 2800) * Math.PI));

    // ── الصدى: يخرج من العلامة ويخفت. التمدد صغير (1 → 1.42): لو كبر،
    //    تنفرد اطراف المنحنى الى الجانبين فتقرأ «اجنحة» لا هالة. ──
    if (!reduced && bloom > 0.995) {
      mctx.globalCompositeOperation = "multiply";
      var RINGS = 3, PERIOD = 5200;
      for (var i = 0; i < RINGS; i++) {
        var p = ((t / PERIOD) + i / RINGS) % 1;      // 0 → 1 دورة الحلقة
        var k = breath * (1 + p * 0.42);              // يتمدد قليلا
        var a = Math.pow(1 - p, 2) * Math.min(p * 6, 1) * 0.5; // يظهر ثم يخفت
        mctx.strokeStyle = rgba(GOLD, a);
        mctx.lineWidth = STROKE_U * unit * (0.5 - p * 0.34);
        curve(mctx, cx, cy, unit, k, ctrlY);
        mctx.stroke();
      }
      mctx.globalCompositeOperation = "source-over";
    }

    // ── الهالة: تمريرات الفا متدرّجة تعمّق السطح حول العلامة (لا blur).
    //    المضاعفات محسوبة على ثخن القلب — تبقى ضيّقة والا صارت كتلة لا هالة. ──
    mctx.globalCompositeOperation = "multiply";
    var halo = [[3.4, 0.055, SAGE], [2.0, 0.075, GOLD], [1.3, 0.085, GOLD]];
    for (var g = 0; g < halo.length; g++) {
      mctx.strokeStyle = rgba(halo[g][2], halo[g][1]);
      mctx.lineWidth = STROKE_U * unit * halo[g][0];
      curve(mctx, cx, cy, unit, breath, ctrlY);
      mctx.stroke();
    }
    mctx.globalCompositeOperation = "source-over";

    // ── قلب العلامة ──
    mctx.strokeStyle = rgba(INK, 1);
    mctx.lineWidth = STROKE_U * unit;
    curve(mctx, cx, cy, unit, breath, ctrlY);
    mctx.stroke();
  }

  /* ── الحقل: تدرّج النهار + دفء بطيء يتحرك خلف العلامة ────────────────── */
  /* يُرسم على لوح خفي بنصف الدقة ثم يُمدّد. الحقل تدرّجات ناعمة بحتة فالتمديد
     غير مرئي، بينما تنخفض كلفة البكسل الى الربع — يهم لان `multiply` اغلى من
     `lighter`، ولان الصفحة ترسم بلا توقف (بطارية). */
  var FIELD_SCALE = 0.5;
  var field = document.getElementById("field");
  var fctx = field && field.getContext("2d");
  var buf = document.createElement("canvas");
  var bctx = buf.getContext("2d");
  var fW = 0, fH = 0, bW = 0, bH = 0;
  var px = 0, py = 0, tx = 0, ty = 0; // متابعة المؤشر (ناعمة)

  function sizeField() {
    fW = window.innerWidth;
    fH = window.innerHeight;
    field.width = Math.round(fW * DPR);
    field.height = Math.round(fH * DPR);
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.imageSmoothingEnabled = true;

    bW = Math.max(1, Math.round(fW * FIELD_SCALE));
    bH = Math.max(1, Math.round(fH * FIELD_SCALE));
    buf.width = bW;
    buf.height = bH;
    bctx.setTransform(FIELD_SCALE, 0, 0, FIELD_SCALE, 0, 0); // نرسم بوحدات CSS
  }

  var BLOBS = [
    { c: GOLD, r: 0.62, a: 0.16, sx: 0.00011, sy: 0.00007, ox: -0.16, oy: -0.05 },
    { c: SAGE, r: 0.50, a: 0.17, sx: -0.00008, sy: 0.00012, ox: 0.20, oy: 0.08 },
    { c: GOLD, r: 0.40, a: 0.11, sx: 0.00014, sy: -0.00009, ox: 0.05, oy: 0.16 }
  ];

  function drawField(t) {
    bctx.globalCompositeOperation = "source-over";

    // تدرّج النهار: فاتح كريمي في الوسط، ينزاح نحو النعناع عند الحواف —
    // نفس تدرّج شاشة الترياق، مبسوطا شعاعيا.
    var lift = bctx.createRadialGradient(
      fW / 2, fH * 0.46, 0, fW / 2, fH * 0.46, Math.max(fW, fH) * 0.78
    );
    lift.addColorStop(0, "#fdfaf3");
    lift.addColorStop(0.45, "#f4ebdc");
    lift.addColorStop(1, "#dfe6dd");
    bctx.fillStyle = lift;
    bctx.fillRect(0, 0, fW, fH);

    // على سطح فاتح، الوهج يُطرح: multiply يصبغ الكريمي بدل ان يبيّضه
    bctx.globalCompositeOperation = "multiply";
    var R = Math.max(fW, fH);
    for (var i = 0; i < BLOBS.length; i++) {
      var b = BLOBS[i];
      var x = fW / 2 + (b.ox + Math.sin(t * b.sx) * 0.1) * fW + px * (14 + i * 9);
      var y = fH / 2 + (b.oy + Math.cos(t * b.sy) * 0.1) * fH + py * (10 + i * 7);
      var rad = R * b.r * 0.5;
      var g = bctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, rgba(b.c, b.a));
      g.addColorStop(0.55, rgba(b.c, b.a * 0.24));
      g.addColorStop(1, rgba(b.c, 0));
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, fW, fH);
    }
    bctx.globalCompositeOperation = "source-over";

    // تمديد اللوح الخفي على الكانفس الظاهر
    fctx.drawImage(buf, 0, 0, bW, bH, 0, 0, field.width, field.height);
  }

  /* ── الحلقة ──────────────────────────────────────────────────────────── */
  var BLOOM_MS = 1500;
  var t0 = null;
  var running = true;

  function easeOutBack(x) {
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function frame(now) {
    if (t0 === null) t0 = now;
    var t = now - t0;

    // ملاحقة ناعمة للمؤشر — عمق بلا قفزات
    px += (tx - px) * 0.045;
    py += (ty - py) * 0.045;

    var bloom = reduced ? 1 : Math.min(t / BLOOM_MS, 1);
    drawField(t);
    drawMark(t, reduced ? 1 : easeOutBack(bloom));

    if (running) requestAnimationFrame(frame);
  }

  function resize() {
    sizeField();
    sizeMark();
  }

  function init() {
    if (!mctx || !fctx) return;
    resize();
    window.addEventListener("resize", resize);

    if (!reduced) {
      window.addEventListener("pointermove", function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    // لا نرسم على تبويب مخفي
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        running = false;
      } else if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    });

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
