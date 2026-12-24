import { InvitationConfig } from '../types/invitation';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toICSDateString(date: Date): string {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

export function downloadInvitationICS(config: InvitationConfig): void {
  const start = new Date(config.dateISO);
  if (Number.isNaN(start.getTime())) return;

  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const now = new Date();

  const summary = `Nosso Encontro · ${config.venueName}`;
  const location = config.venueName;
  const description = `Convite especial de ${config.senderName} para ${config.recipientName} na ${config.venueName}.`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Convite Especial//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${now.getTime()}@convite-especial`,
    `DTSTAMP:${toICSDateString(now)}`,
    `DTSTART:${toICSDateString(start)}`,
    `DTEND:${toICSDateString(end)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'casa-mineira-espetaria-09-jan.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
