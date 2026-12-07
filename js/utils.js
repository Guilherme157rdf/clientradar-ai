export function uuid() { return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`; }
export function nowIso() { return new Date().toISOString(); }
export function stripDiacritics(value = '') { return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
export function normalizeName(value = '') { return stripDiacritics(value).toLowerCase().trim().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
export function sanitizeText(value = '', max = 10000) { return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max); }
export function clamp(value, min, max) { return Math.max(min, Math.min(max, Number(value) || 0)); }
export function stableHash(value = '') { let hash = 2166136261; for (const char of String(value)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); } return (hash >>> 0).toString(36); }

export function validateWebsite(value = '') {
  const raw = String(value || '').trim(); if (!raw) return { ok: false, empty: true, reason: 'URL vazia.' };
  try { const url = new URL(raw); if (!['http:', 'https:'].includes(url.protocol)) return { ok: false, reason: 'Protocolo deve ser http ou https.' }; if (!url.hostname || (!url.hostname.includes('.') && url.hostname !== 'localhost')) return { ok: false, reason: 'Host inválido.' }; if (url.username || url.password) return { ok: false, reason: 'Credenciais na URL não são permitidas.' }; return { ok: true, url: url.href }; }
  catch { return { ok: false, reason: 'URL inválida.' }; }
}
export function normalizedDomain(value = '') { try { return new URL(value).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; } }
export function externalHref(value) { const checked = validateWebsite(value); return checked.ok ? checked.url : ''; }

export function normalizePhoneBR(raw = '') {
  const original = String(raw || '').trim(); if (!original) return { original: '', value: '', status: 'not_provided_by_source', valid: false };
  let digits = original.replace(/\D/g, ''); let national = digits;
  if (national.startsWith('55') && (national.length === 12 || national.length === 13)) national = national.slice(2);
  let valid = false;
  if (national.length === 10 || national.length === 11) { const area = Number(national.slice(0, 2)); const numberLength = national.length - 2; valid = area >= 11 && area <= 99 && (numberLength === 8 || numberLength === 9); }
  return valid ? { original, value: `+55${national}`, status: 'available', valid: true } : { original, value: original, status: 'invalid', valid: false };
}

export function escapeFormulaInjection(value = '') { const text = String(value ?? ''); return /^[=+\-@]/.test(text) ? `'${text}` : text; }
function csvCell(value = '') { const text = escapeFormulaInjection(value); return `"${String(text).replaceAll('"', '""')}"`; }
export function toCSV(rows = [], columns = []) { const header = columns.map((c) => csvCell(c.label || c.key)).join(','); const body = rows.map((row) => columns.map((c) => csvCell(typeof c.value === 'function' ? c.value(row) : row[c.key])).join(',')); return `\uFEFF${[header, ...body].join('\r\n')}\r\n`; }

export function formatDate(value) { if (!value) return 'não informado'; const date = new Date(value); return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date) : 'não informado'; }
export function formatDateOnly(value) { if (!value) return 'não informado'; const date = new Date(value); return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(date) : 'não informado'; }

export function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) { if (value == null || value === false) continue; if (key === 'text') node.textContent = String(value); else if (key === 'class') node.className = value; else if (key === 'value') node.value = value; else if (key === 'checked') node.checked = Boolean(value); else if (key === 'disabled') node.disabled = Boolean(value); else if (key === 'selected') node.selected = Boolean(value); else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value); else node.setAttribute(key, String(value)); }
  const list = Array.isArray(children) ? children : [children]; for (const child of list) { if (child == null || child === false) continue; node.append(child.nodeType ? child : document.createTextNode(String(child))); } return node;
}
export function replace(node, children = []) { node.replaceChildren(...(Array.isArray(children) ? children : [children]).filter(Boolean)); return node; }
export function field(label, input, hint = '') { const id = input.id || `field-${String(label).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`; input.id = id; return h('div', { class: 'field' }, [h('label', { for: id, text: label }), input, hint ? h('p', { class: 'muted', text: hint }) : null]); }
export function button(label, onClick, attrs = {}) { return h('button', { type: 'button', text: label, ...attrs, onClick }); }
export function select(options = [], value = '', attrs = {}) { const node = h('select', attrs); for (const option of options) { const item = typeof option === 'string' ? { value: option, label: option } : option; node.append(h('option', { value: item.value, text: item.label || item.value, selected: item.value === value })); } return node; }
export function badge(status = '', label = status) { return h('span', { class: `badge ${String(status).includes('invalid') || String(status).includes('failed') ? 'danger' : String(status).includes('available') || String(status).includes('converted') ? 'success' : ''}`, text: label }); }
export async function copy(text) { await navigator.clipboard.writeText(text); }
export function download(filename, content, type = 'text/plain;charset=utf-8') { const blob = content instanceof Blob ? content : new Blob([content], { type }); const url = URL.createObjectURL(blob); const a = h('a', { href: url, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
export function externalLink(label, href, attrs = {}) { return h('a', { href, target: '_blank', rel: 'noopener noreferrer', text: label, ...attrs }); }

export function emptyState(title, text, actionLabel = '', onAction = null) { return h('div', { class: 'empty' }, [h('h3', { text: title }), h('p', { text }), actionLabel ? button(actionLabel, onAction, { class: 'primary' }) : null]); }
export function skeleton(rows = 3) { return h('div', { 'aria-label': 'Carregando', role: 'status' }, Array.from({ length: rows }, () => h('div', { class: 'skeleton' }))); }

export function scanDangerousKeys(value, path = '', errors = []) { if (!value || typeof value !== 'object') return errors; for (const key of Object.keys(value)) { if (['__proto__', 'constructor', 'prototype'].includes(key)) errors.push(`${path || 'raiz'}: chave bloqueada ${key}.`); scanDangerousKeys(value[key], path ? `${path}.${key}` : key, errors); } return errors; }
