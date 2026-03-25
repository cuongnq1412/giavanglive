// Utility functions ported from index.php

export function formatNumber(num, decimals = 2) {
  const n = parseFloat(num);
  if (isNaN(n)) return '0.00';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatVND(num) {
  if (!num) return '0';
  return Math.round(num).toLocaleString('vi-VN');
}

export function formatVNDPrice(price) {
  if (!price) return '-';
  const thousands = price / 1000;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(thousands);
}

export function formatSilverPrice(price) {
  if (!price) return '-';
  let actualPrice = price;
  if (price > 1000) actualPrice = price / 10;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(actualPrice);
}

export function formatTimestamp(ts) {
  if (!ts) return '';
  if (typeof ts === 'number' || !isNaN(ts)) {
    const raw = Number(ts);
    const normalized = raw > 1e12 ? raw : raw * 1000;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  return ts;
}

export function getCookie(name) {
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length);
  }
  return null;
}

export function setCookie(name, value, days) {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}
