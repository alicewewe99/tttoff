import type { CollectedLeaveData, LeaveFormState } from '../types/leave';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function getOffsetDateIso(dayOffset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLeaveDate(dateIso: string): string {
  if (!dateIso) return '';
  const parts = dateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${d.getMonth() + 1}月${d.getDate()}日 (${WEEKDAYS[d.getDay()]})`;
}

export function collectLeaveData(form: LeaveFormState): CollectedLeaveData {
  return {
    dateIso: form.dateIso,
    dateLabel: formatLeaveDate(form.dateIso),
    caseName: form.caseName.trim(),
    attendance: form.attendance
      .map((row) => {
        const name = row.name.trim();
        const note = (row.note ?? '').trim();
        const status =
          row.status === '自訂'
            ? note || '自由填寫'
            : note
              ? `${row.status}（${note}）`
              : row.status;
        return { name, note, status };
      })
      .filter((row) => row.name.length > 0 || row.note.length > 0)
      .map(({ name, status }) => ({ name, status })),
    bus: form.bus
      .map((row) => ({ name: row.name.trim(), status: row.status }))
      .filter((row) => row.name.length > 0),
    meal: form.meal
      .map((row) => ({
        name: row.name.trim(),
        status: row.type === '自訂' ? row.custom.trim() || '自由填寫' : row.type,
      }))
      .filter((row) => row.name.length > 0),
    notes: form.notes
      .map((row) => ({ name: row.name.trim(), reason: row.reason.trim() }))
      .filter((row) => row.name.length > 0 || row.reason.length > 0),
  };
}

export function formatLeaveNoticeText(data: CollectedLeaveData): string {
  let text = '【長輩請假通知 🍄 ✨ 🌟】\n\n';

  if (data.dateLabel) {
    text += `📅 日期：${data.dateLabel}\n`;
  }
  if (data.caseName) {
    text += `👤 個案：${data.caseName}\n`;
  }
  if (data.dateLabel || data.caseName) {
    text += '\n';
  }

  if (data.attendance.length > 0) {
    text += '🏫 出席：\n';
    data.attendance.forEach((item) => {
      text += `${item.name ? `${item.name} - ` : ''}${item.status}\n`;
    });
    text += '\n';
  }

  if (data.bus.length > 0) {
    text += '🚐 交通車：\n';
    data.bus.forEach((item) => {
      text += `${item.name} - ${item.status}\n`;
    });
    text += '\n';
  }

  if (data.meal.length > 0) {
    text += '🍱 伙食：\n';
    data.meal.forEach((item) => {
      text += `${item.name} - ${item.status}\n`;
    });
    text += '\n';
  }

  if (data.notes.length > 0) {
    text += '📌 備註：\n';
    data.notes.forEach((item) => {
      text += `${item.name ? `${item.name}：` : ''}${item.reason}\n`;
    });
  }

  return text.trim();
}

export function summarizeLeaveData(data: CollectedLeaveData): string {
  const parts: string[] = [];
  if (data.caseName) parts.push(data.caseName);
  if (data.attendance.length > 0) parts.push(`出席 ${data.attendance.length} 筆`);
  if (data.bus.length > 0) parts.push(`交通車 ${data.bus.length} 筆`);
  if (data.meal.length > 0) parts.push(`伙食 ${data.meal.length} 筆`);
  if (data.notes.length > 0) parts.push(`備註 ${data.notes.length} 筆`);
  return parts.length > 0 ? parts.join(' · ') : '尚未填寫名單';
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '\n') {
      lines.push(currentLine);
      currentLine = '';
      continue;
    }
    const testLine = currentLine + char;
    if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = `    ${char}`;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Renders the 2x Retina Mario Adventure style leave notification card and returns its PNG data URL.
 */
export function renderMarioLeaveCard(data: CollectedLeaveData): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const width = 640;
  const dpr = 2;
  const margin = 24;
  const cardX = margin;
  const cardY = 72;
  const cardW = width - margin * 2;
  const leftX = cardX + 26;
  const maxTextWidth = cardW - 60;

  ctx.font = '500 17px "Noto Sans TC", sans-serif';
  const attLines = data.attendance.flatMap((item) =>
    wrapCanvasText(
      ctx,
      `• ${item.name ? `${item.name} ： ` : ''}${item.status}`,
      maxTextWidth
    )
  );
  const busLines = data.bus.flatMap((item) =>
    wrapCanvasText(ctx, `• ${item.name} ： ${item.status}`, maxTextWidth)
  );
  const mealLines = data.meal.flatMap((item) =>
    wrapCanvasText(ctx, `• ${item.name} ： ${item.status}`, maxTextWidth)
  );
  const noteLines = data.notes.flatMap((item) =>
    wrapCanvasText(
      ctx,
      `• ${item.name ? `${item.name}：` : ''}${item.reason}`,
      maxTextWidth
    )
  );

  const hasEntries =
    attLines.length > 0 ||
    busLines.length > 0 ||
    mealLines.length > 0 ||
    noteLines.length > 0;

  let height = 176;
  if (data.dateLabel) height += 30;
  if (data.caseName) height += 30;
  if (data.dateLabel || data.caseName) height += 14;

  if (attLines.length > 0) height += 38 + attLines.length * 27;
  if (busLines.length > 0) height += 38 + busLines.length * 27;
  if (mealLines.length > 0) height += 38 + mealLines.length * 27;
  if (noteLines.length > 0) height += 38 + noteLines.length * 27;
  if (!hasEntries) height += 54;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  // Mario sky-blue backdrop with soft pixel dots
  ctx.fillStyle = '#5c94fc';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let y = 84; y < height - 30; y += 44) {
    for (let x = 18; x < width; x += 44) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top brick header bar
  ctx.fillStyle = '#b84418';
  ctx.fillRect(0, 0, width, 54);
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.3)';
  ctx.lineWidth = 2;
  for (let y = 18; y < 54; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let x = 0; x < width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 18);
    ctx.moveTo(x + 18, 18);
    ctx.lineTo(x + 18, 36);
    ctx.moveTo(x, 36);
    ctx.lineTo(x, 54);
    ctx.stroke();
  }
  ctx.fillStyle = '#f8b800';
  ctx.fillRect(0, 50, width, 4);

  // Header title with crisp drop shadow
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px "Noto Sans TC", sans-serif';
  ctx.shadowColor = '#111827';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillText('🍄 長輩請假通知 🌟', 24, 35);
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Hard offset shadow behind main white card
  const cardH = height - cardY - 48;
  ctx.fillStyle = '#111827';
  ctx.fillRect(cardX + 4, cardY + 6, cardW, cardH);

  // Main white pixel card
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111827';
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  let currentY = cardY + 36;

  if (data.dateLabel) {
    ctx.fillStyle = '#111827';
    ctx.font = '700 18px "Noto Sans TC", sans-serif';
    ctx.fillText(`📅 日期：${data.dateLabel}`, leftX, currentY);
    currentY += 30;
  }

  if (data.caseName) {
    ctx.fillStyle = '#111827';
    ctx.font = '700 18px "Noto Sans TC", sans-serif';
    ctx.fillText(`👤 個案：${data.caseName}`, leftX, currentY);
    currentY += 30;
  }

  if (data.dateLabel || data.caseName) {
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftX, currentY - 12);
    ctx.lineTo(cardX + cardW - 26, currentY - 12);
    ctx.stroke();
    currentY += 12;
  }

  const drawSection = (title: string, color: string, lines: string[]) => {
    if (lines.length === 0) return;
    ctx.fillStyle = color;
    ctx.font = '900 18px "Noto Sans TC", sans-serif';
    ctx.fillText(title, leftX, currentY);
    currentY += 27;

    ctx.fillStyle = '#1f2937';
    ctx.font = '500 17px "Noto Sans TC", sans-serif';
    lines.forEach((line) => {
      ctx.fillText(line, leftX + 6, currentY);
      currentY += 27;
    });
    currentY += 10;
  };

  drawSection('🏫 出席狀態：', '#b45309', attLines);
  drawSection('🚐 交通車接送：', '#1d4ed8', busLines);
  drawSection('🍱 伙食需求：', '#15803d', mealLines);
  drawSection('📌 備註與原因：', '#be185d', noteLines);

  if (!hasEntries) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '500 16px "Noto Sans TC", sans-serif';
    ctx.fillText('尚未填寫出席、交通車、伙食或備註名單。', leftX, currentY + 8);
  }

  // Bottom green ground strip
  const groundY = height - 30;
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, groundY, width, 30);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, groundY + 4, width, 5);
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, groundY, width, 4);

  // Classic green Mario pipe on bottom right
  const pipeX = width - 86;
  const pipeY = groundY - 46;
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(pipeX, pipeY, 50, 46);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(pipeX + 8, pipeY + 15, 8, 31);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(pipeX + 38, pipeY + 15, 12, 31);

  ctx.fillStyle = '#16a34a';
  ctx.fillRect(pipeX - 5, pipeY, 60, 15);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(pipeX + 4, pipeY + 2, 10, 11);

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.strokeRect(pipeX, pipeY, 50, 46);
  ctx.strokeRect(pipeX - 5, pipeY, 60, 15);

  return canvas.toDataURL('image/png');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);

  if (!copied && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }
  return copied;
}

export function triggerFileDownload(url: string, filename: string, revokeAfter = false): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfter) {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
