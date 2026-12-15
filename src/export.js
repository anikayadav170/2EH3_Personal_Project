// Export the description as a file the person can keep or bring to an
// appointment. Both files are made in the browser; nothing is uploaded.

import { formatToday } from './i18n/index.js';

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTxt(t, text) {
  const content = `${t('export.documentTitle')}\n${formatToday()}\n\n${text}\n`;
  download(new Blob([content], { type: 'text/plain;charset=utf-8' }), `${t('export.fileName')}.txt`);
}

export async function exportPdf(t, text) {
  // Loaded only when needed, so the page itself stays quick to open.
  const { jsPDF } = await import('jspdf');
  // The built-in Helvetica covers Western European languages (English, French,
  // Spanish…). For other scripts (e.g. Arabic, Chinese, Hindi), embed a font
  // that covers them with doc.addFont() before writing text.
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const margin = 64;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const pageBottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;

  doc.setTextColor(50, 41, 92); // navy from the palette
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(t('export.documentTitle'), margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(formatToday(), margin, y);
  y += 30;

  doc.setFontSize(14);
  const lineHeight = 20;
  for (const paragraph of text.split('\n')) {
    for (const line of doc.splitTextToSize(paragraph, width)) {
      if (y > pageBottom) { doc.addPage(); y = margin; }
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += 6;
  }

  doc.save(`${t('export.fileName')}.pdf`);
}
