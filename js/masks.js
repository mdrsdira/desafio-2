/**
 * Máscaras de digitação: (00) 00000-0000, 000.000.000-00, dd/mm/aaaa, 00000-000.
 *
 * Regra de ouro: se a pessoa digitar letras ou dígitos a mais, a máscara NÃO
 * apaga nada em silêncio. O texto fica como foi digitado e o validador mostra
 * a mensagem de erro — assim a pessoa entende o que precisa corrigir.
 */
(function (root) {
  'use strict';

  const digitsOf = (value) => String(value).replace(/\D/g, '');

  /** Só formata se o texto tiver apenas dígitos e separadores aceitos. */
  function canFormat(value, allowed) {
    return allowed.test(value);
  }

  // Cada formatador monta o texto aos poucos e só coloca o separador
  // quando já existe um dígito depois dele (assim o Backspace funciona bem).
  function formatPhone(value) {
    if (!canFormat(value, /^[\d\s()+-]*$/)) return value;
    const d = digitsOf(value);
    if (d.length > 11) return value;
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    const ddd = d.slice(0, 2);
    const rest = d.slice(2);
    // 10 dígitos: 0000-0000 · 11 dígitos: 00000-0000
    const split = d.length === 11 ? 5 : 4;
    if (rest.length <= split) return `(${ddd}) ${rest}`;
    return `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`;
  }

  function formatCPF(value) {
    if (!canFormat(value, /^[\d.\-\s]*$/)) return value;
    const d = digitsOf(value);
    if (d.length > 11) return value;
    let out = d.slice(0, 3);
    if (d.length > 3) out += '.' + d.slice(3, 6);
    if (d.length > 6) out += '.' + d.slice(6, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }

  function formatDate(value) {
    if (!canFormat(value, /^[\d/\s]*$/)) return value;
    const d = digitsOf(value);
    if (d.length > 8) return value;
    let out = d.slice(0, 2);
    if (d.length > 2) out += '/' + d.slice(2, 4);
    if (d.length > 4) out += '/' + d.slice(4, 8);
    return out;
  }

  function formatCEP(value) {
    if (!canFormat(value, /^[\d\-\s]*$/)) return value;
    const d = digitsOf(value);
    if (d.length > 8) return value;
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  }

  const formatters = { phone: formatPhone, cpf: formatCPF, date: formatDate, cep: formatCEP };

  /**
   * Aplica a máscara mantendo o cursor no lugar certo: conta quantos dígitos
   * havia antes do cursor e devolve o cursor para depois do mesmo dígito.
   */
  function applyMask(input, type) {
    const format = formatters[type];
    if (!format) return;

    const before = input.value;
    const caret = input.selectionStart ?? before.length;
    const digitsBeforeCaret = digitsOf(before.slice(0, caret)).length;

    const after = format(before);
    if (after === before) return;
    input.value = after;

    // Reposiciona o cursor
    let pos = 0;
    let seen = 0;
    while (pos < after.length && seen < digitsBeforeCaret) {
      if (/\d/.test(after[pos])) seen++;
      pos++;
    }
    if (document.activeElement === input) input.setSelectionRange(pos, pos);
  }

  const api = { formatPhone, formatCPF, formatDate, formatCEP, applyMask };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Masks = api;
})(typeof window !== 'undefined' ? window : globalThis);
