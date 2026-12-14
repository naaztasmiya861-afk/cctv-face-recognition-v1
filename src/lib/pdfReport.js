// Builds the search report as a PDF in the browser (no extra packages needed)

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 40;

const latin1 = text => {
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    bytes[i] = code < 256 ? code : 63; // "?" for characters the standard fonts lack
  }
  return bytes;
};

const clean = text => String(text ?? "").replace(/[\r\n\t]+/g, " ").replace(/[\\()]/g, ch => "\\" + ch);
const rgb = c => c.map(v => (v / 255).toFixed(3)).join(" ");

// Turn any picture (png, jpg, webp) into JPEG bytes the PDF can hold
const imageCache = new Map();
async function toJpeg(src) {
  if (!src) return null;
  if (imageCache.has(src)) return imageCache.get(src);
  const result = await new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        if (!canvas.width || !canvas.height) return resolve(null);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const binary = atob(canvas.toDataURL("image/jpeg", 0.88).split(",")[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        resolve({ bytes, width: canvas.width, height: canvas.height });
      } catch (err) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, result);
  return result;
}

class PdfDoc {
  constructor() {
    this.pages = [];
    this.images = [];
    this.page = null;
  }

  addPage() {
    this.page = { ops: [], images: [] };
    this.pages.push(this.page);
  }

  text(x, y, str, size = 10, bold = false, color = [30, 30, 30]) {
    this.page.ops.push(
      `BT /${bold ? "F2" : "F1"} ${size} Tf ${rgb(color)} rg ${x.toFixed(1)} ${(PAGE_H - y - size).toFixed(1)} Td (${clean(str)}) Tj ET`
    );
  }

  // Text centred between the page margins
  centered(y, str, size = 10, bold = false, color = [30, 30, 30]) {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `${bold ? "bold " : ""}${size}px Helvetica, Arial, sans-serif`;
    const width = ctx.measureText(str).width;
    this.text(Math.max(MARGIN, (PAGE_W - width) / 2), y, str, size, bold, color);
  }

  // Cut text so it fits in the given width (Helvetica averages about 0.5 of its size per letter)
  fit(str, width, size) {
    const max = Math.max(1, Math.floor(width / (size * 0.52)));
    str = String(str ?? "");
    return str.length > max ? str.slice(0, Math.max(1, max - 3)) + "..." : str;
  }

  rect(x, y, w, h, fill, stroke) {
    const ops = [];
    if (fill) ops.push(`${rgb(fill)} rg ${x.toFixed(1)} ${(PAGE_H - y - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    if (stroke) ops.push(`${rgb(stroke)} RG 0.6 w ${x.toFixed(1)} ${(PAGE_H - y - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
    this.page.ops.push(ops.join("\n"));
  }

  line(x1, y1, x2, y2, color = [200, 200, 200]) {
    this.page.ops.push(`${rgb(color)} RG 0.6 w ${x1} ${PAGE_H - y1} m ${x2} ${PAGE_H - y2} l S`);
  }

  // Draw a picture inside the box, keeping its proportions
  image(img, x, y, w, h) {
    if (!img) return;
    let index = this.images.indexOf(img);
    if (index < 0) index = this.images.push(img) - 1;
    if (!this.page.images.includes(index)) this.page.images.push(index);
    const scale = Math.min(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    this.page.ops.push(`q ${dw.toFixed(1)} 0 0 ${dh.toFixed(1)} ${dx.toFixed(1)} ${(PAGE_H - dy - dh).toFixed(1)} cm /Im${index} Do Q`);
  }

  toBlob(footerText) {
    const chunks = [];
    const offsets = [];
    let offset = 0;
    const push = bytes => { chunks.push(bytes); offset += bytes.length; };
    const write = text => push(latin1(text));
    const start = num => { offsets[num] = offset; write(`${num} 0 obj\n`); };

    const imageBase = 5;
    const pageBase = imageBase + this.images.length;
    const total = pageBase + this.pages.length * 2;

    write("%PDF-1.4\n");
    start(1); write("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    start(2);
    const kids = this.pages.map((_, i) => `${pageBase + i * 2 + 1} 0 R`).join(" ");
    write(`<< /Type /Pages /Kids [${kids}] /Count ${this.pages.length} >>\nendobj\n`);
    start(3); write("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n");
    start(4); write("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n");

    this.images.forEach((img, i) => {
      start(imageBase + i);
      write(`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`);
      push(img.bytes);
      write("\nendstream\nendobj\n");
    });

    this.pages.forEach((page, i) => {
      const footer = `BT /F1 8 Tf 0.5 0.5 0.5 rg ${MARGIN} 22 Td (${clean(footerText)}   |   Page ${i + 1} of ${this.pages.length}) Tj ET`;
      const content = latin1([...page.ops, footer].join("\n"));
      const contentNum = pageBase + i * 2;
      start(contentNum);
      write(`<< /Length ${content.length} >>\nstream\n`);
      push(content);
      write("\nendstream\nendobj\n");

      start(contentNum + 1);
      const xobjects = page.images.map(n => `/Im${n} ${imageBase + n} 0 R`).join(" ");
      write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${xobjects} >> >> /Contents ${contentNum} 0 R >>\nendobj\n`);
    });

    const xref = offset;
    write(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let n = 1; n < total; n++) write(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
    write(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(chunks, { type: "application/pdf" });
  }
}

/*
 data = {
   date, videos: [names], disclaimer,
   people: [{ name, dept, badge, clearance, photo,
              videos: [{ name, unreadable, windows: [{ start, end, best, pct, result, thumb }] }] }]
 }
*/
export async function buildSearchReport(data) {
  const doc = new PdfDoc();
  const blue = [37, 99, 235];
  const grey = [100, 110, 125];
  const green = [5, 130, 90];
  const red = [200, 40, 40];
  const amber = [190, 110, 10];
  let y = 0;

  const newPage = () => { doc.addPage(); y = MARGIN; };
  const room = needed => { if (y + needed > PAGE_H - 50) newPage(); };

  newPage();
  doc.centered(y, "CCTV Face Search Report", 22, true, blue);
  y += 32;
  doc.line(MARGIN, y, PAGE_W - MARGIN, y, blue);
  y += 12;
  const inner = PAGE_W - MARGIN * 2;
  doc.text(MARGIN, y, `Search date: ${data.date}`, 10);
  y += 15;
  doc.text(MARGIN, y, doc.fit(`Videos searched: ${data.videos.join(", ")}`, inner, 10), 10);
  y += 15;
  doc.text(MARGIN, y, doc.fit(`People searched: ${data.people.map(p => p.name).join(", ")}`, inner, 10), 10);
  y += 26;

  doc.text(MARGIN, y, "Summary", 13, true);
  y += 22;
  data.people.forEach(person => {
    const windows = person.videos.reduce((n, v) => n + v.windows.length, 0);
    const found = person.videos.filter(v => v.windows.length).length;
    const unreadable = person.videos.some(v => v.unreadable);
    const note = windows
      ? `Found in ${found} of ${person.videos.length} video${person.videos.length === 1 ? "" : "s"} (${windows} appearance${windows === 1 ? "" : "s"})`
      : unreadable ? "Could not read video" : "Not found";
    doc.text(MARGIN, y, doc.fit(person.name, 150, 10), 10, true);
    doc.text(MARGIN + 160, y, note, 10, false, windows ? green : red);
    y += 16;
  });
  y += 8;

  for (const person of data.people) {
    room(130);
    doc.rect(MARGIN, y, inner, 84, [243, 246, 252]);
    const photo = await toJpeg(person.photo);
    doc.image(photo, MARGIN + 8, y + 10, 64, 64);
    doc.text(MARGIN + 86, y + 12, doc.fit(person.name, inner - 100, 15), 15, true);
    doc.text(MARGIN + 86, y + 36, doc.fit([person.dept, person.clearance].filter(Boolean).join(" | "), inner - 100, 10), 10, false, grey);
    doc.text(MARGIN + 86, y + 52, doc.fit(`ID: ${person.badge || "-"}`, inner - 100, 10), 10, false, grey);
    y += 96;

    for (const video of person.videos) {
      room(60);
      doc.text(MARGIN, y, doc.fit(`Video: ${video.name}`, inner, 10), 10, true);
      y += 18;
      if (!video.windows.length) {
        doc.text(MARGIN + 10, y, video.unreadable ? "Could not read this video" : "Not found in this video", 10, false, red);
        y += 24;
        continue;
      }

      const header = () => {
        doc.rect(MARGIN, y, inner, 16, [230, 235, 245]);
        ["Time in video", "Best moment", "Best match", "Result", "Face in video"].forEach((label, i) =>
          doc.text(MARGIN + 8 + [0, 120, 215, 300, 400][i], y + 3, label, 8.5, true, grey));
        y += 20;
      };
      header();
      for (const win of video.windows) {
        if (y + 62 > PAGE_H - 50) { newPage(); header(); }
        const strong = win.result === "Strong";
        doc.text(MARGIN + 8, y + 22, `${win.start} - ${win.end}`, 10);
        doc.text(MARGIN + 128, y + 22, win.best, 10);
        doc.text(MARGIN + 223, y + 22, `${win.pct}%`, 10, true);
        doc.text(MARGIN + 308, y + 22, win.result, 10, true, strong ? green : amber);
        doc.image(await toJpeg(win.thumb), MARGIN + 408, y, 54, 54);
        doc.line(MARGIN, y + 59, PAGE_W - MARGIN, y + 59, [225, 228, 235]);
        y += 62;
      }
      y += 10;
    }
    y += 6;
  }

  return doc.toBlob(data.disclaimer);
}
