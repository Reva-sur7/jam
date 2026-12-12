// Draws the Jam wordmark into every <span class="jam-logo">: lowercase "jam" in Plus Jakarta Sans ExtraBold
// with a mint "go" dot in place of the j's dot. The SVG is cropped to the letters' actual ink, so sizes and
// clear space are exact. Options on the span: data-size (height in px), data-ink (letters), data-dot (dot).
// When every logo is drawn, <html> gets data-ready="1" (the export script waits for this).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const FS = 330, BASE = 300, TRACK = -14;       // font size, baseline and tracking in drawing units
  const R = 0.12 * FS, GAP = 0.065 * FS;         // dot radius and the gap between dot and stem
  let geo = null;

  function measure() {
    const c = document.createElement("canvas").getContext("2d");
    c.font = `800 ${FS}px "Plus Jakarta Sans"`;
    if ("letterSpacing" in c) c.letterSpacing = TRACK + "px";
    const all = c.measureText("ȷam"), j = c.measureText("ȷ");
    const xTop = BASE - all.actualBoundingBoxAscent;            // top of the x-height (dotless j, a, m)
    const cx = j.actualBoundingBoxRight - 0.076 * FS;           // centre of the j's stem
    const cy = xTop - GAP - R;
    const x0 = Math.min(-all.actualBoundingBoxLeft, cx - R), x1 = all.actualBoundingBoxRight;
    const y0 = cy - R, y1 = BASE + all.actualBoundingBoxDescent;
    return { cx, cy, x0, y0, w: x1 - x0, h: y1 - y0 };
  }

  function build(el) {
    const ink = el.dataset.ink || "#212427", dot = el.dataset.dot || "#3ED175", size = +el.dataset.size || 80;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `${geo.x0.toFixed(1)} ${geo.y0.toFixed(1)} ${geo.w.toFixed(1)} ${geo.h.toFixed(1)}`);
    svg.setAttribute("height", size); svg.setAttribute("width", (size * geo.w / geo.h).toFixed(1));
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "jam");
    svg.style.display = "block"; svg.style.overflow = "visible";
    svg.innerHTML = `<text x="0" y="${BASE}" font-family="Plus Jakarta Sans" font-weight="800" font-size="${FS}" letter-spacing="${TRACK}" fill="${ink}">&#x237;am</text><circle cx="${geo.cx.toFixed(1)}" cy="${geo.cy.toFixed(1)}" r="${R}" fill="${dot}"/>`;
    el.replaceChildren(svg);
  }

  // The app-icon letter: the same dotless j and dot, cropped to its own ink
  function icon(el, h, ink = "#FFFFFF", dot = "#3ED175") {
    const c = document.createElement("canvas").getContext("2d");
    c.font = `800 ${FS}px "Plus Jakarta Sans"`;
    const m = c.measureText("ȷ");
    const x0 = Math.min(-m.actualBoundingBoxLeft, geo.cx - R), x1 = Math.max(m.actualBoundingBoxRight, geo.cx + R);
    const y0 = geo.cy - R, y1 = BASE + m.actualBoundingBoxDescent, w = x1 - x0, hh = y1 - y0;
    el.innerHTML = `<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)}" height="${h}" width="${(h * w / hh).toFixed(1)}" style="display:block;overflow:visible" role="img" aria-label="Jam app icon"><text x="0" y="${BASE}" font-family="Plus Jakarta Sans" font-weight="800" font-size="${FS}" fill="${ink}">&#x237;</text><circle cx="${geo.cx.toFixed(1)}" cy="${geo.cy.toFixed(1)}" r="${R}" fill="${dot}"/></svg>`;
  }

  // Ratio helpers for pages that draw clear space: dot diameter as a share of the logo's height
  window.JamLogo = { dotShare: () => (2 * R) / geo.h, aspect: () => geo.w / geo.h, draw: (el) => build(el), icon };

  document.fonts.load(`800 ${FS}px "Plus Jakarta Sans"`, "ȷam").then(() => document.fonts.ready).then(() => {
    geo = measure();
    document.querySelectorAll(".jam-logo").forEach(build);
    document.dispatchEvent(new Event("jamlogo"));
    document.documentElement.dataset.ready = "1";
  });
})();
