// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-brown; icon-glyph: sf:wand.and.stars;
// Виджет «Следующий урок» — 7 Б класс · v3
// Scriptable (iPhone). Размеры: маленький, средний, экран блокировки.
// Цвет и иконка меняются в зависимости от предмета.

// ---------- Время уроков ----------
const LESSON_MIN = 40; // длительность урока, минут

// Время начала каждого урока (конец считается автоматически: начало + LESSON_MIN)
// 2 смена: 14:00–14:40, 14:50–15:30, 15:40–16:20, 16:30–17:10, 17:20–18:00, 18:05–18:45, 18:50–19:30
const STARTS = ["14:00", "14:50", "15:40", "16:30", "17:20", "18:05", "18:50"];

// ---------- Расписание ----------
// [номер урока, предмет, кабинет]
const SCHEDULE = {
  1: [ // Понедельник
    [1, "Биология", "35"],
    [2, "Русский язык", "13"],
    [3, "Алгебра", "27"],
    [4, "Литература", "13"],
    [5, "Физика", "25"],
    [6, "География", "29"],
  ],
  2: [ // Вторник
    [1, "Физкультура", "спортзал"],
    [2, "История", "30"],
    [3, "Английский язык", "7, 23"],
    [4, "Русский язык", "13"],
    [5, "ОБЗР", "29"],
    [6, "Геометрия", "27"],
    [7, "Информатика", ""],
  ],
  3: [ // Среда
    [1, "Алгебра", "27"],
    [2, "Музыка", ""],
    [3, "География", "29"],
    [4, "История", "14"],
    [5, "Русский язык", "13"],
    [6, "Вероятность и статистика", "27"],
  ],
  4: [ // Четверг
    [1, "Английский язык", "7, 23"],
    [2, "Русский язык", "13"],
    [3, "Геометрия", "27"],
    [4, "Физика", "25"],
    [5, "Физкультура", "спортзал"],
    [6, "ИЗО", "8"],
  ],
  5: [ // Пятница
    [1, "Труд (технология)", ""],
    [2, "Труд (технология)", ""],
    [3, "Английский язык", "7, 34"],
    [4, "Алгебра", "27"],
    [5, "История", "30"],
    [6, "Литература", "13"],
  ],
};

// ---------- Оформление предметов ----------
// e — эмодзи, c — градиент (2 цвета), s — короткое название
const THEMES = {
  "Биология":                 { e: "🧬", c: ["#2E8B2E", "#0F5C3A"], s: "Биология" },
  "Физика":                   { e: "⚛️", c: ["#4776E6", "#8E54E9"], s: "Физика" },
  "История":                  { e: "🏛️", c: ["#B7791F", "#6B3E0A"], s: "История" },
  "География":                { e: "🌍", c: ["#11998E", "#0B5D6B"], s: "География" },
  "Вероятность и статистика": { e: "🎲", c: ["#7F00FF", "#E100FF"], s: "Вероятность" },
  "Алгебра":                  { e: "➗", c: ["#F12711", "#B3123C"], s: "Алгебра" },
  "Геометрия":                { e: "📐", c: ["#EE0979", "#FF6A00"], s: "Геометрия" },
  "Английский язык":          { e: "🇬🇧", c: ["#1D2671", "#C33764"], s: "Английский" },
  "Русский язык":             { e: "✍️", c: ["#2193B0", "#1B4F8F"], s: "Русский" },
  "Литература":               { e: "📖", c: ["#614385", "#516395"], s: "Литература" },
  "Информатика":              { e: "💻", c: ["#141E30", "#35577D"], s: "Информатика" },
  "Музыка":                   { e: "🎵", c: ["#DA22FF", "#6A11CB"], s: "Музыка" },
  "ИЗО":                      { e: "🎨", c: ["#FF7E5F", "#E0356B"], s: "ИЗО" },
  "Физкультура":              { e: "⚽", c: ["#00B09B", "#2E8B2E"], s: "Физкультура" },
  "Труд (технология)":        { e: "🛠️", c: ["#485563", "#232B33"], s: "Труд" },
  "ОБЗР":                     { e: "🛡️", c: ["#556270", "#2C3E50"], s: "ОБЗР" },
};
const DEFAULT_THEME = { e: "📚", c: ["#232526", "#414345"], s: null };
const GOLD = "#FFD479";

const theme = (name) => THEMES[name] || DEFAULT_THEME;
const shortName = (name) => theme(name).s || name;

const DAY_NAMES = ["воскресенье", "понедельник", "вторник", "среду", "четверг", "пятницу", "субботу"];

// ---------- Логика ----------
function atTime(baseDate, hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(baseDate);
  d.setHours(h, m, 0, 0);
  return d;
}

// «каб. 27», «каб. 7, 23», «спортзал», «каб. —»
function roomLabel(room) {
  if (!room) return "каб. —";
  return /^\d/.test(room) ? `каб. ${room}` : room;
}

// Живой таймер (тикает сам, без обновления виджета)
function addTimerRow(parent, label, target, size, color) {
  const r = parent.addStack();
  r.centerAlignContent();
  if (label) {
    const l = r.addText(label);
    l.font = Font.semiboldSystemFont(size);
    l.textColor = color;
    l.lineLimit = 1;
  }
  const d = r.addDate(target);
  d.applyTimerStyle();
  d.font = Font.boldMonospacedSystemFont(size);
  d.textColor = color;
  d.lineLimit = 1;
  d.minimumScaleFactor = 0.7;
  d.leftAlignText();
  return r;
}

function fmt(d) {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function humanMins(from, to) {
  const m = Math.max(1, Math.ceil((to - from) / 60000));
  if (m < 60) return `${m} мин`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h} ч` : `${h} ч ${r} мин`;
}

function buildLessons(now) {
  const result = [];
  for (let offset = 0; offset < 8; offset++) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    const dow = day.getDay();
    const lessons = SCHEDULE[dow];
    if (!lessons) continue;
    for (const [num, name, room] of lessons) {
      const start = atTime(day, STARTS[num - 1]);
      result.push({
        num, name, room, dow, offset,
        start,
        end: new Date(start.getTime() + LESSON_MIN * 60000),
      });
    }
  }
  return result;
}

function dayLabel(lesson) {
  if (lesson.offset === 0) return "Сегодня";
  if (lesson.offset === 1) return "Завтра";
  return "В " + DAY_NAMES[lesson.dow];
}

// «через 25 мин» или «Завтра»
function whenLabel(lesson, now) {
  return lesson.offset === 0 ? `через ${humanMins(now, lesson.start)}` : dayLabel(lesson);
}

// ---------- Рисование ----------
// Полоска дня: уроки (круглые) и перемены (маленькие точки между ними).
// Пройденное — яркое, текущий урок/перемена — с золотым прогрессом.
function dotsImage(lessons, now, nextLesson, h, maxW) {
  const gap = Math.round(h / 2);
  const activeW = h * 3.5;       // текущий урок
  const breakW = h * 0.55;       // обычная перемена
  const breakActiveW = h * 2.2;  // текущая перемена

  // уроки и перемены по порядку
  const segs = [];
  lessons.forEach((l, i) => {
    if (i > 0) segs.push({ brk: true, from: lessons[i - 1].end, to: l.start });
    segs.push({ brk: false, l });
  });
  segs.forEach((g) => {
    if (g.brk) g.cur = g.from <= now && now < g.to;
    else g.cur = g.l.start <= now && now < g.l.end;
    g.w = g.brk ? (g.cur ? breakActiveW : breakW) : (g.cur ? activeW : h);
  });

  const total = segs.reduce((sum, g, i) => sum + g.w + (i ? gap : 0), 0);
  const dc = new DrawContext();
  dc.size = new Size(Math.max(total, 1), h);
  dc.opaque = false;
  dc.respectScreenScale = true;

  const pill = (x, width, height, color) => {
    const y = (h - height) / 2;
    dc.setFillColor(color);
    const path = new Path();
    path.addRoundedRect(new Rect(x, y, width, height), height / 2, height / 2);
    dc.addPath(path);
    dc.fillPath();
  };

  let x = 0;
  for (const g of segs) {
    if (g.brk) {
      const bh = g.cur ? h : h * 0.55;
      if (g.cur) {
        pill(x, g.w, bh, new Color("#ffffff", 0.3));
        const frac = (now - g.from) / (g.to - g.from);
        pill(x, Math.max(bh, g.w * frac), bh, new Color(GOLD));
      } else {
        const done = g.to <= now;
        pill(x, g.w, bh, new Color("#ffffff", done ? 0.9 : 0.28));
      }
    } else if (g.cur) {
      pill(x, g.w, h, new Color("#ffffff", 0.3));
      const frac = (now - g.l.start) / (g.l.end - g.l.start);
      pill(x, Math.max(h, g.w * frac), h, new Color(GOLD));
    } else {
      const done = g.l.end <= now;
      const isNext = nextLesson && g.l.start.getTime() === nextLesson.start.getTime();
      const color = done ? new Color("#ffffff", 0.9)
                  : isNext ? new Color("#ffffff", 0.65)
                  : new Color("#ffffff", 0.28);
      pill(x, g.w, h, color);
    }
    x += g.w + gap;
  }

  const k = maxW && total > maxW ? maxW / total : 1;
  return { img: dc.getImage(), size: new Size(Math.max(total, 1) * k, h * k) };
}

function addBadge(parent, emoji, size, fontSize) {
  const b = parent.addStack();
  b.size = new Size(size, size);
  b.cornerRadius = size * 0.3;
  b.backgroundColor = new Color("#ffffff", 0.2);
  b.centerAlignContent();
  b.addSpacer();
  const t = b.addText(emoji);
  t.font = Font.systemFont(fontSize);
  b.addSpacer();
  return b;
}

function addPill(parent, text, fontSize) {
  const p = parent.addStack();
  p.backgroundColor = new Color("#000000", 0.22);
  p.cornerRadius = 7;
  p.setPadding(2, 7, 2, 7);
  const t = p.addText(text);
  t.font = Font.semiboldSystemFont(fontSize);
  t.textColor = Color.white();
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return p;
}

function addLabel(parent, text, color, opacity) {
  const t = parent.addText(text);
  t.font = Font.heavySystemFont(9);
  t.textColor = new Color(color || "#ffffff", opacity == null ? 0.65 : opacity);
  t.lineLimit = 1;
  return t;
}

// Ползунок прогресса (заполненная часть золотая)
function addBar(parent, frac, w, h) {
  const dc = new DrawContext();
  dc.size = new Size(w, h);
  dc.opaque = false;
  dc.respectScreenScale = true;
  const pill = (width, color) => {
    dc.setFillColor(color);
    const path = new Path();
    path.addRoundedRect(new Rect(0, 0, width, h), h / 2, h / 2);
    dc.addPath(path);
    dc.fillPath();
  };
  pill(w, new Color("#ffffff", 0.3));
  const f = Math.min(1, Math.max(0, frac));
  pill(Math.max(h, w * f), new Color(GOLD));
  const im = parent.addImage(dc.getImage());
  im.imageSize = new Size(w, h);
  return im;
}

// ---------- Состояние ----------
// lesson — идёт урок, break — перемена, wait — ждём начала, none — уроков нет
const family = config.widgetFamily || "medium";
const now = new Date();
const all = buildLessons(now);
const current = all.find((l) => l.start <= now && now < l.end);
const next = all.find((l) => l.start > now);
const prev = all.filter((l) => l.offset === 0 && l.end <= now).pop();

let mode = "none";
let focus = null;      // урок, который показываем крупно
let brkStart = null;   // начало перемены
if (current) {
  mode = "lesson";
  focus = current;
} else if (next) {
  focus = next;
  if (prev && next.offset === 0) { mode = "break"; brkStart = prev.end; }
  else mode = "wait";
}

// Ползунок + текст «сколько осталось»: до конца урока или до конца перемены
function addSlider(parent, width, size, barH, compact) {
  const gold = new Color(GOLD);
  if (mode === "lesson") {
    addTimerRow(parent, compact ? "до конца " : "⏱ до конца урока ", focus.end, size, gold);
    parent.addSpacer(3);
    addBar(parent, (now - focus.start) / (focus.end - focus.start), width, barH);
  } else if (mode === "break") {
    addTimerRow(parent, compact ? "перемена " : "☕ перемена, ещё ", focus.start, size, gold);
    parent.addSpacer(3);
    addBar(parent, (now - brkStart) / (focus.start - brkStart), width, barH);
  } else if (mode === "wait") {
    if (focus.offset === 0) {
      addTimerRow(parent, "до начала ", focus.start, size, gold);
    } else {
      const t = parent.addText(dayLabel(focus));
      t.font = Font.semiboldSystemFont(size);
      t.textColor = gold;
    }
  }
}

const w = new ListWidget();

// обновление: во время урока/перемены — каждую минуту (для ползунка)
let refresh = new Date(now.getTime() + (mode === "lesson" || mode === "break" ? 1 : 5) * 60 * 1000);
if (current && current.end < refresh) refresh = current.end;
if (next && next.start < refresh) refresh = next.start;
w.refreshAfterDate = refresh;

if (family === "accessoryInline") {
  // ----- Экран блокировки: строка -----
  if (mode === "lesson") w.addText(`${theme(focus.name).e} ${shortName(focus.name)} до ${fmt(focus.end)}`);
  else if (mode === "break") w.addText(`☕ Перемена до ${fmt(focus.start)}`);
  else w.addText(focus ? `${theme(focus.name).e} ${shortName(focus.name)} ${fmt(focus.start)}` : "Уроков нет");

} else if (family === "accessoryCircular") {
  // ----- Экран блокировки: кружок -----
  w.addAccessoryWidgetBackground = true;
  const col = w.addStack();
  col.layoutVertically();
  col.centerAlignContent();
  if (mode === "none") {
    col.addText("🎉");
  } else {
    const e = col.addText(mode === "break" ? "☕" : theme(focus.name).e);
    e.font = Font.systemFont(18);
    let label;
    if (mode === "lesson") label = humanMins(now, focus.end).replace(" мин", "м");
    else if (mode === "break") label = humanMins(now, focus.start).replace(" мин", "м");
    else label = focus.offset === 0 ? humanMins(now, focus.start).replace(" мин", "м") : fmt(focus.start);
    const t = col.addText(label);
    t.font = Font.boldSystemFont(11);
  }

} else if (family === "accessoryRectangular") {
  // ----- Экран блокировки: прямоугольник -----
  w.addAccessoryWidgetBackground = true;
  if (focus) {
    const head = mode === "break" ? `☕ Перемена → ${focus.name}` : `${theme(focus.name).e} ${focus.name}`;
    const t1 = w.addText(head);
    t1.font = Font.boldSystemFont(13);
    t1.lineLimit = 1;
    t1.minimumScaleFactor = 0.7;
    const t2 = w.addText(`${fmt(focus.start)}–${fmt(focus.end)} (${LESSON_MIN} мин) · ${roomLabel(focus.room)}`);
    t2.font = Font.systemFont(12);
    t2.lineLimit = 1;
    t2.minimumScaleFactor = 0.7;
    if (mode === "lesson") addTimerRow(w, "до конца ", focus.end, 11, Color.white());
    else if (mode === "break") addTimerRow(w, "перемена ещё ", focus.start, 11, Color.white());
    else if (focus.offset === 0) addTimerRow(w, "начало через ", focus.start, 11, Color.white());
    else {
      const t3 = w.addText(dayLabel(focus));
      t3.font = Font.systemFont(11);
      t3.lineLimit = 1;
    }
  } else {
    w.addText("Уроков нет 🎉");
  }

} else {
  // ----- Главный экран -----
  const th = focus ? theme(focus.name) : DEFAULT_THEME;
  const grad = new LinearGradient();
  grad.colors = th.c.map((c) => new Color(c));
  grad.locations = [0, 1];
  grad.startPoint = new Point(0, 0);
  grad.endPoint = new Point(1, 1);
  w.backgroundGradient = grad;

  const dayOffset = focus ? focus.offset : 0;
  const dayLessons = all.filter((l) => l.offset === dayOffset);

  if (!focus) {
    w.setPadding(16, 16, 16, 16);
    w.addSpacer();
    const t = w.addText("Уроков больше нет 🎉");
    t.font = Font.heavySystemFont(20);
    t.textColor = Color.white();
    const s2 = w.addText("Отдыхай!");
    s2.font = Font.mediumSystemFont(13);
    s2.textColor = new Color("#ffffff", 0.75);
    w.addSpacer();

  } else if (family === "small") {
    // ===== МАЛЕНЬКИЙ =====
    w.setPadding(12, 14, 12, 14);

    const top = w.addStack();
    top.centerAlignContent();
    addBadge(top, th.e, 34, 20);
    top.addSpacer();
    if (mode === "wait" && focus.offset === 0) {
      addTimerRow(top, "через ", focus.start, 11, new Color(GOLD));
    } else {
      const st = top.addText(mode === "lesson" ? `Урок ${focus.num}`
                           : mode === "break" ? "Перемена" : dayLabel(focus));
      st.font = Font.semiboldSystemFont(11);
      st.textColor = new Color(GOLD);
      st.lineLimit = 1;
    }

    w.addSpacer(8);

    const title = w.addText(focus.name);
    title.font = Font.heavySystemFont(16);
    title.textColor = Color.white();
    title.lineLimit = 2;
    title.minimumScaleFactor = 0.6;

    w.addSpacer(3);

    const time = w.addText(`${fmt(focus.start)} – ${fmt(focus.end)}`);
    time.font = Font.boldSystemFont(15);
    time.textColor = new Color("#ffffff", 0.95);

    w.addSpacer(4);
    const rr = w.addStack();
    rr.centerAlignContent();
    addPill(rr, roomLabel(focus.room), 11);
    rr.addSpacer(5);
    const dur = rr.addText(`${LESSON_MIN} мин`);
    dur.font = Font.semiboldSystemFont(11);
    dur.textColor = new Color("#ffffff", 0.8);
    dur.lineLimit = 1;

    w.addSpacer();
    if (mode === "lesson" || mode === "break") {
      const sl = w.addStack();
      sl.layoutVertically();
      addSlider(sl, 125, 11, 6, true);
    } else {
      const d = dotsImage(dayLessons, now, next, 6, 125);
      const im = w.addImage(d.img);
      im.imageSize = d.size;
    }

  } else {
    // ===== СРЕДНИЙ / БОЛЬШОЙ =====
    w.setPadding(12, 16, 12, 14);

    const root = w.addStack();
    root.layoutHorizontally();

    // --- левая часть ---
    const left = root.addStack();
    left.layoutVertically();

    const labelText = mode === "lesson" ? `● СЕЙЧАС · УРОК ${focus.num}`
                    : mode === "break" ? `☕ ПЕРЕМЕНА · ДАЛЬШЕ УРОК ${focus.num}`
                    : "СЛЕДУЮЩИЙ УРОК";
    addLabel(left, labelText, mode === "wait" ? "#ffffff" : GOLD, mode === "wait" ? 0.65 : 1);
    left.addSpacer(5);

    const row = left.addStack();
    row.centerAlignContent();
    addBadge(row, th.e, 40, 23);
    row.addSpacer(10);

    const col = row.addStack();
    col.layoutVertically();
    const title = col.addText(focus.name);
    title.font = Font.heavySystemFont(17);
    title.textColor = Color.white();
    title.lineLimit = 2;
    title.minimumScaleFactor = 0.6;
    col.addSpacer(3);
    const pr = col.addStack();
    pr.centerAlignContent();
    addPill(pr, roomLabel(focus.room), 11);
    pr.addSpacer(5);
    const dur = pr.addText(`${LESSON_MIN} мин`);
    dur.font = Font.semiboldSystemFont(11);
    dur.textColor = new Color("#ffffff", 0.8);
    dur.lineLimit = 1;

    left.addSpacer(6);

    const time = left.addText(`${fmt(focus.start)} – ${fmt(focus.end)}`);
    time.font = Font.heavySystemFont(22);
    time.textColor = Color.white();
    time.lineLimit = 1;
    time.minimumScaleFactor = 0.8;

    left.addSpacer(3);
    addSlider(left, 180, 12, 7, false);

    left.addSpacer();

    const d = dotsImage(dayLessons, now, next, 7, 185);
    const im = left.addImage(d.img);
    im.imageSize = d.size;

    root.addSpacer(10);

    // --- правая панель ---
    const panel = root.addStack();
    panel.layoutVertically();
    panel.size = new Size(108, 0);
    panel.backgroundColor = new Color("#ffffff", 0.14);
    panel.cornerRadius = 16;
    panel.setPadding(10, 10, 10, 8);

    const addRow = (l) => {
      const r = panel.addStack();
      r.layoutVertically();
      const n = r.addText(`${theme(l.name).e} ${shortName(l.name)}`);
      n.font = Font.boldSystemFont(11);
      n.textColor = Color.white();
      n.lineLimit = 1;
      n.minimumScaleFactor = 0.7;
      const t = r.addText(`${fmt(l.start)} · ${roomLabel(l.room)}`);
      t.font = Font.mediumSystemFont(9.5);
      t.textColor = new Color("#ffffff", 0.7);
      t.lineLimit = 1;
      t.minimumScaleFactor = 0.7;
      panel.addSpacer(5);
    };

    const later = all
      .filter((l) => l.start > focus.start && l.offset === focus.offset)
      .slice(0, 3);

    if (later.length) {
      addLabel(panel, mode === "lesson" ? "ДАЛЬШЕ" : "ПОТОМ", "#ffffff", 0.65);
      panel.addSpacer(3);
      later.forEach(addRow);
    } else {
      addLabel(panel, mode === "lesson" ? "ДАЛЬШЕ" : "ПОТОМ", "#ffffff", 0.65);
      panel.addSpacer(3);
      const t = panel.addText("Это последний урок на сегодня");
      t.font = Font.mediumSystemFont(10);
      t.textColor = new Color("#ffffff", 0.8);
    }
    panel.addSpacer();
  }
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentMedium(); // для превью: presentSmall() / presentMedium()
}
Script.complete();
