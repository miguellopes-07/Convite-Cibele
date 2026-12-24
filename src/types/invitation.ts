export type AppStage = 'loading' | 'sequence' | 'celebration';

export interface InvitationConfig {
  recipientName: string;
  senderName: string;
  venueName: string;
  dateISO: string;
  finalMessage: string;
  soundtrackUrl: string;
}

export const INVITATION_CONFIG: InvitationConfig = {
  recipientName: 'Cibele',
  senderName: 'Miguel',
  venueName: 'Casa Mineira Espetaria',
  dateISO: '2027-01-09T19:00',
  finalMessage:
    'Você acabou de deixar o meu dia muito mais feliz! Já estou contando as horas para nos encontrarmos.',
  soundtrackUrl: '/assets/aistudio/Patience__7Sr91G7m0SA__35f7a760.webm',
};

export function formatPortugueseDate(dateISO: string): {
  weekday: string;
  dayMonth: string;
  year: string;
  time: string;
  fullLabel: string;
} {
  const safeDate = new Date(dateISO);
  if (Number.isNaN(safeDate.getTime())) {
    return {
      weekday: 'Sábado',
      dayMonth: '09 de Janeiro',
      year: '2027',
      time: '19:00',
      fullLabel: 'Sábado, 09 de Janeiro · 19:00',
    };
  }

  const weekdayRaw = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(safeDate);
  const weekday = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);

  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(safeDate);
  const monthRaw = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(safeDate);
  const month = monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1);
  const year = new Intl.DateTimeFormat('pt-BR', { year: 'numeric' }).format(safeDate);
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(safeDate);

  return {
    weekday,
    dayMonth: `${day} de ${month}`,
    year,
    time,
    fullLabel: `${weekday}, ${day} de ${month} · ${time}`,
  };
}
