export const NOTICES = {
  created: 'Позицію додано',
  deleted: 'Позицію видалено',
  updated: 'Зміни збережено',
} as const;

export type Notice = keyof typeof NOTICES;

export function isNotice(value: string): value is Notice {
  return value === 'created' || value === 'deleted' || value === 'updated';
}

export function readNotice(params: URLSearchParams): Notice | null {
  const raw = params.get('notice');
  if (raw === null) {
    return null;
  }
  return isNotice(raw) ? raw : null;
}
