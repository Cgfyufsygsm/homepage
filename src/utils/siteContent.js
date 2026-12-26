export const splitParagraphs = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x).trim()).filter(Boolean);
  }

  return String(raw || '')
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean);
};

export const parseYear = (value) => {
  const m = String(value || '').match(/\d{4}/);
  return m ? Number(m[0]) : 0;
};

export const toPublicUrl = (value) => {
  if (!value) return '';
  if (/^(https?:|data:|blob:|mailto:|tel:)/i.test(value)) return value;

  const clean = String(value).replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
};
