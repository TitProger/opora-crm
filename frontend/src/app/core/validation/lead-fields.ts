export const NAME_MIN = 2;
export const NAME_MAX = 255;
export const SOURCE_MAX = 255;
export const COMMENT_MAX = 2000;
export const PHONE_LOCAL_LENGTH = 10;
export const PHONE_PLACEHOLDER = '+7 (999) 123-45-67';

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё]+(?:[ '\-][A-Za-zА-Яа-яЁё]+)*$/;

export type LeadFieldErrors = {
  name?: string;
  phone?: string;
  source?: string;
  comment?: string;
};

export function extractLocalPhoneDigits(raw: string): string {
  let digits = (raw ?? '').replace(/\D/g, '');

  if (digits.startsWith('8') && digits.length >= 11) {
    digits = `7${digits.slice(1)}`;
  }

  return digits.slice(-PHONE_LOCAL_LENGTH);
}

export function formatPhoneDisplay(raw: string | null | undefined): string {
  if (!raw?.trim()) {
    return '—';
  }

  const digits = extractLocalPhoneDigits(raw);

  if (digits.length !== PHONE_LOCAL_LENGTH) {
    return raw;
  }

  return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
}

export function parseLeadPhone(raw: string): { value?: string; error?: string } {
  const digits = extractLocalPhoneDigits(raw);

  if (!digits.length) {
    return { error: 'Укажите телефон' };
  }

  if (digits.length !== PHONE_LOCAL_LENGTH) {
    return { error: 'Введите номер полностью: +7 (XXX) XXX-XX-XX' };
  }

  return { value: `+7${digits}` };
}


export function parseLeadName(raw: string): { value?: string; error?: string } {
  const name = raw.trim().replace(/\s+/g, ' ');

  if (!name) {
    return { error: 'Укажите имя' };
  }

  if (name.length < NAME_MIN) {
    return { error: `Имя не короче ${NAME_MIN} символов` };
  }

  if (name.length > NAME_MAX) {
    return { error: `Имя не длиннее ${NAME_MAX} символов` };
  }

  if (!NAME_PATTERN.test(name)) {
    return { error: 'В имени только буквы, пробел и дефис. Цифры и прочие знаки нельзя' };
  }

  return { value: name };
}

export function parseLeadSource(raw: string): { value?: string; error?: string } {
  const source = raw.trim();

  if (!source) {
    return { error: 'Укажите источник' };
  }

  if (source.length > SOURCE_MAX) {
    return { error: `Источник не длиннее ${SOURCE_MAX} символов` };
  }

  return { value: source };
}

export function parseLeadComment(raw: string | null | undefined): { value: string | null; error?: string } {
  const comment = (raw ?? '').trim();

  if (!comment) {
    return { value: null };
  }

  if (comment.length > COMMENT_MAX) {
    return { value: null, error: `Комментарий не длиннее ${COMMENT_MAX} символов` };
  }

  return { value: comment };
}

export function validateLeadFields(form: {
  name?: string;
  phone?: string;
  source?: string;
  comment?: string | null;
}): { errors: LeadFieldErrors; values?: { name: string; phone: string; source: string; comment: string | null } } {
  const name = parseLeadName(form.name ?? '');
  const phone = parseLeadPhone(form.phone ?? '');
  const source = parseLeadSource(form.source ?? '');
  const comment = parseLeadComment(form.comment);

  const errors: LeadFieldErrors = {
    ...(name.error ? { name: name.error } : {}),
    ...(phone.error ? { phone: phone.error } : {}),
    ...(source.error ? { source: source.error } : {}),
    ...(comment.error ? { comment: comment.error } : {}),
  };

  if (Object.keys(errors).length) {
    return { errors };
  }

  return {
    errors: {},
    values: {
      name: name.value!,
      phone: phone.value!,
      source: source.value!,
      comment: comment.value,
    },
  };
}
