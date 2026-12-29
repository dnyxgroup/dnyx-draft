'use client';
export async function readyPreview() {
  const el = document.querySelector<HTMLElement>('.markdown-body');
  if (!el || !el.offsetWidth) throw Error('Open the preview before exporting.');
  const start = Date.now();
  while (el.querySelector('[data-rendering="true"]')) {
    if (Date.now() - start > 12000) throw Error('A diagram is still rendering. Retry when ready.');
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  await document.fonts.ready;
  await Promise.all(
    [...el.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)),
  );
  return el;
}
export async function capturePreview(appearance: 'light' | 'dark') {
  const { default: capture } = await import('html2canvas-pro');
  const el = await readyPreview();
  const dark = appearance === 'dark';
  const scale = Math.min(
    2,
    30000 / Math.max(el.scrollHeight, el.scrollWidth),
    Math.sqrt(48000000 / Math.max(1, el.scrollHeight * el.scrollWidth)),
  );
  if (scale < 0.6) throw Error('This document is too large for image export. Use Print instead.');
  const top = el.getBoundingClientRect().top;
  const boundaries = [...el.querySelectorAll(':scope > *,tr,li,pre,img')].flatMap((node) => {
    const rect = node.getBoundingClientRect();
    return [rect.top - top, rect.bottom - top];
  });
  const canvas = await capture(el, {
    scale,
    useCORS: true,
    logging: false,
    backgroundColor: dark ? '#090d16' : '#fff',
    onclone: (copy, element) => {
      copy.documentElement.classList.toggle('dark', dark);
      element.style.color = dark ? '#e6edf3' : '#24292f';
      element.style.backgroundColor = dark ? '#090d16' : 'white';
    },
  });
  return { canvas, boundaries: boundaries.map((y) => Math.floor(y * scale)) };
}
export function nextBreak(start: number, height: number, total: number, boundaries: number[]) {
  const end = Math.min(total, start + height);
  if (end === total) return end;
  return (
    boundaries.reduce(
      (best, y) => (y > start + height * 0.65 && y <= end && y > best ? y : best),
      0,
    ) || end
  );
}
export async function exportToPDF(title: string, appearance: 'light' | 'dark' = 'light') {
  const { default: PDF } = await import('jspdf');
  const { canvas, boundaries } = await capturePreview(appearance);
  const pdf = new PDF({ unit: 'mm', format: 'a4' });
  const width = pdf.internal.pageSize.getWidth() - 20;
  const height = Math.max(
    1,
    Math.floor(((pdf.internal.pageSize.getHeight() - 20) * canvas.width) / width),
  );
  const page = document.createElement('canvas');
  page.width = canvas.width;
  let start = 0;
  while (start < canvas.height) {
    const end = nextBreak(start, height, canvas.height, boundaries);
    page.height = end - start;
    const ctx = page.getContext('2d');
    if (!ctx) throw Error('Cannot render PDF page.');
    ctx.drawImage(canvas, 0, -start);
    if (start) pdf.addPage();
    pdf.addImage(page, 'PNG', 10, 10, width, (page.height * width) / page.width);
    start = end;
  }
  pdf.save((title.replace(/\.md$/i, '').replace(/[\\/:*?"<>|]/g, '_') || 'document') + '.pdf');
}
