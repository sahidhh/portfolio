/**
 * Tier Bank: seven rounded routing-tier plates seated in a recessed bench tray.
 * At rest they form a stepped ascending profile with tier 01 (cheap default) marked
 * bright. Moving the pointer lifts the chosen plate on the 700ms ease-out curve and
 * staggers neighbours outwards by distance; tier index is punched as dots on each tab.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register,
} = HL;

const N = 7, W = 82, G = 15, TW = 22, TH = 7, TK = 1.5;
const HEIGHTS = [38, 41, 44, 47, 50, 53, 58];
const NAMES = ["00 default", "01 lookup", "02 hotfix", "03 investigation", "04 implementation", "05 architecture", "06 premium"];
const TABS = [6, 30, 54];
const REST = -11, BACK = -22, FWD = 18, LIFT = 15;
const X0 = -6, X1 = W + 6, Y0 = -9, Y1 = (N - 1) * G + 10, WH = 19, WR = 6, WT = 2.4;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function tray(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.4)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH));
  const oT = LR(ringAt(P, run(outer, front), WH));
  const oB = LR(ringAt(P, run(outer, front), 0));
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 12, 6, hx + 12, 12, 3, 5))), "nf"],
    [poly(onFront(rrect(hx - 10, 7.6, hx + 10, 10.4, 1.4, 5))), "nf lo"],
  ];
  return { far, near };
}

function plate(i) {
  const h = HEIGHTS[i], t0 = TABS[i % 3];
  const shape = fillet(
    [[0, 0], [W, 0], [W, h], [t0 + TW, h], [t0 + TW, h + TH], [t0, h + TH], [t0, h], [0, h]],
    [1, 1, 3, 1.8, 2.2, 2.2, 1.8, 3],
  );
  return { idx: i, h, t0, shape };
}

function pose(P, i, h, t0, shape, th, lift) {
  const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
  const w = (u, v) => P(u, yb + v * s, v * c + lift);
  const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
  const punch = [];
  for (let k = 0; k < 7; k++) {
    punch.push(w(t0 + TW / 2 + ((k % 4) - 1.5) * 3.6, h + TH / 2 + (0.5 - Math.floor(k / 4)) * 2.6));
  }
  return {
    back: poly(shape.map((p) => wb(p[0], p[1]))),
    face: poly(shape.map((p) => w(p[0], p[1]))),
    head: seg(w(6, h - 10), w(W - 6, h - 10)),
    rules: [h - 17, h - 24, h - 30].map((v) => seg(w(6, v), w(W - 6, v))).join(""),
    punch,
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.58);
  const maxH = HEIGHTS[N - 1] + TH + LIFT;
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, maxH], [X1, Y1, maxH]], 200, 168);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = tray(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const plates = [];
  for (let i = 0; i < N; i++) {
    const { h, t0, shape } = plate(i);
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp);
    const face = mk("path", { class: i === 0 ? "sil hi" : "sil" }, grp);
    const head = mk("path", { class: i === 0 ? "nf hi" : "nf" }, grp);
    const rules = mk("path", { class: "nf lo" }, grp);
    const punch = [];
    for (let k = 0; k < 7; k++) {
      punch.push(mk("circle", { r: 1.05, class: "dot " + (k === i ? (i === 0 ? "" : "m") : "off") }, grp));
    }
    plates.push({ h, t0, shape, back, face, head, rules, punch, a: tween(REST), z: tween(0) });
  }

  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  // Static hit bands on resting top edges (rule 01: hit areas never move)
  const restTop = (i) => P(W / 2, i * G + HEIGHTS[i] * Math.sin(rad(REST)), HEIGHTS[i] * Math.cos(rad(REST)));
  const centers = Array.from({ length: N }, (_, i) => restTop(i));
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const exLen = Math.hypot(ex[0], ex[1]);

  function hit([x, y]) {
    let best = -1, bestD = 1e9;
    for (let i = 0; i < N; i++) {
      const dx = x - centers[i][0], dy = y - centers[i][1];
      const along = Math.abs((dx * ex[0] + dy * ex[1]) / exLen);
      const dist = Math.hypot(dx, dy);
      if (along <= W * 0.62 && dist < 34 && dist < bestD) { bestD = dist; best = i; }
    }
    return best;
  }

  function draw(i, th, lift) {
    const pl = plates[i], q = pose(P, i, pl.h, pl.t0, pl.shape, th, lift);
    pl.back.setAttribute("d", q.back);
    pl.face.setAttribute("d", q.face);
    pl.head.setAttribute("d", q.head);
    pl.rules.setAttribute("d", q.rules);
    pl.punch.forEach((el, k) => place(el, q.punch[k]));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    plates.forEach((pl, i) => {
      draw(i, tval(pl.a, now), tval(pl.z, now));
      if (!tdone(pl.a, now) || !tdone(pl.z, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    const litIdx = a >= 0 ? a : 0; // rule 04 & 05: one bright rest mark gives way to pointer choice
    plates.forEach((pl, i) => {
      const delay = Math.abs(i - from) * stag;
      const th = a < 0 ? REST : i < a ? BACK : i > a ? FWD : 0;
      tset(pl.a, th, now, delay);
      tset(pl.z, a === i ? LIFT : 0, now, delay);
      const lit = i === litIdx;
      pl.face.classList.toggle("hi", lit);
      pl.head.classList.toggle("hi", lit);
      pl.punch[i].classList.toggle("m", !lit);
    });
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";
  plates.forEach((pl, i) => draw(i, REST, 0));

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "tier-bank",
  means: "Seven stepped routing tiers in a bench tray: hover lifts a tier and staggers its neighbours outwards.",
  rules: [1, 2, 4, 5, 8, 9, 10],
  range: [0, 40, 85],
  tour: [[145, 130], [200, 155], [248, 178], null],
  mount,
});
