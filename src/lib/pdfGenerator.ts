import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { GiftData } from '../types';

function slugify(text: string): string {
  return (text || 'especial')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function downloadTimeCapsulePdf(gift: GiftData): Promise<void> {
  const root = document.getElementById('capsule-pdf-root');
  if (!root) {
    throw new Error('No se encontraron las plantillas de la cápsula PDF.');
  }

  // Ensure fonts are loaded before rendering
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const pages = Array.from(root.querySelectorAll<HTMLElement>('.capsule-pdf-page'));
  if (pages.length === 0) {
    throw new Error('No hay páginas disponibles para generar el PDF.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let i = 0; i < pages.length; i++) {
    const pageEl = pages[i];
    const canvas = await html2canvas(pageEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: i === 0 ? '#FFFFFF' : '#FCFAF5',
      logging: false,
      width: 794,
      height: 1123,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    if (i > 0) {
      pdf.addPage();
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  const recipientSlug = slugify(gift.recipientName);
  const senderSlug = slugify(gift.senderName);
  pdf.save(`Capsula-del-tiempo-${recipientSlug}-y-${senderSlug}.pdf`);
}
