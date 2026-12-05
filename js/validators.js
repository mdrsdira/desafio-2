/**
 * Validadores do formulário de inscrição.
 *
 * Funções puras: recebem o texto digitado e devolvem { valid, message }.
 * Não tocam no DOM, então podem ser testadas no Node (tests/validators.test.js)
 * e usadas no navegador (window.Validators).
 */
(function (root) {
  'use strict';

  const ok = () => ({ valid: true, message: '' });
  const fail = (message) => ({ valid: false, message });

  const onlyDigits = (value) => String(value).replace(/\D/g, '');
  const hasLetters = (value) => /[a-zA-ZÀ-ÿ]/.test(String(value));

  // DDDs em uso no Brasil (Anatel).
  const VALID_DDDS = new Set([
    11, 12, 13, 14, 15, 16, 17, 18, 19,
    21, 22, 24, 27, 28,
    31, 32, 33, 34, 35, 37, 38,
    41, 42, 43, 44, 45, 46, 47, 48, 49,
    51, 53, 54, 55,
    61, 62, 63, 64, 65, 66, 67, 68, 69,
    71, 73, 74, 75, 77, 79,
    81, 82, 83, 84, 85, 86, 87, 88, 89,
    91, 92, 93, 94, 95, 96, 97, 98, 99,
  ]);

  /* ------------------------------------------------------------------ */
  /* Telefone: DDD + número, 10 ou 11 dígitos, sem letras                */
  /* ------------------------------------------------------------------ */
  function validatePhone(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return fail('Informe seu telefone com DDD.');
    if (hasLetters(raw)) return fail('O telefone não pode conter letras.');
    if (/[^\d\s()+-]/.test(raw)) return fail('Use apenas números no telefone.');

    const digits = onlyDigits(raw);
    if (digits.length < 10) {
      return fail('Insira um número de telefone válido, com DDD.');
    }
    if (digits.length > 11) {
      return fail('O telefone tem dígitos a mais. Use DDD + número (até 11 dígitos).');
    }
    if (!VALID_DDDS.has(Number(digits.slice(0, 2)))) {
      return fail(`O DDD ${digits.slice(0, 2)} não existe. Confira o código da sua cidade.`);
    }
    if (digits.length === 11 && digits[2] !== '9') {
      return fail('Celular com 11 dígitos deve começar com 9 depois do DDD.');
    }
    return ok();
  }

  /* ------------------------------------------------------------------ */
  /* E-mail: nome@dominio.tld                                            */
  /* ------------------------------------------------------------------ */
  function validateEmail(value) {
    const email = String(value ?? '').trim();
    if (!email) return fail('Informe seu e-mail.');
    if (/\s/.test(email)) return fail('O e-mail não pode ter espaços.');
    if (!email.includes('@')) return fail('Falta o @ no e-mail. Exemplo: nome@email.com');

    const parts = email.split('@');
    if (parts.length !== 2) return fail('O e-mail deve ter apenas um @.');

    const [local, domain] = parts;
    if (!local) return fail('Falta o nome antes do @. Exemplo: nome@email.com');
    if (!domain) return fail('Falta o domínio depois do @. Exemplo: nome@email.com');

    const localOk = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)
      && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..');
    const domainOk = /^(?=.{1,253}$)([A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/.test(domain);

    if (!localOk || !domainOk) {
      return fail('Insira um e-mail válido, como nome@email.com.');
    }
    return ok();
  }

  /* ------------------------------------------------------------------ */
  /* CPF: 11 dígitos + dígitos verificadores (módulo 11)                 */
  /* ------------------------------------------------------------------ */
  function cpfCheckDigit(digits, length) {
    // Pesos decrescentes: length+1 ... 2
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(digits[i]) * (length + 1 - i);
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  }

  function validateCPF(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return fail('Informe seu CPF.');
    if (hasLetters(raw)) return fail('O CPF não pode conter letras.');
    if (/[^\d.\-\s]/.test(raw)) return fail('Use apenas números no CPF.');

    const digits = onlyDigits(raw);
    if (digits.length !== 11) {
      return fail(`O CPF precisa ter 11 números (você digitou ${digits.length}).`);
    }
    if (/^(\d)\1{10}$/.test(digits)) {
      return fail('CPF inválido: todos os números são iguais.');
    }
    const d1 = cpfCheckDigit(digits, 9);
    const d2 = cpfCheckDigit(digits, 10);
    if (d1 !== Number(digits[9]) || d2 !== Number(digits[10])) {
      return fail('CPF inválido. Confira os números digitados.');
    }
    return ok();
  }

  /* ------------------------------------------------------------------ */
  /* Data de nascimento: dd/mm/aaaa, existente e não futura              */
  /* ------------------------------------------------------------------ */
  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  function daysInMonth(month, year) {
    return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  }

  /** `today` é injetável para os testes não dependerem do relógio. */
  function validateBirthDate(value, today = new Date()) {
    const raw = String(value ?? '').trim();
    if (!raw) return fail('Informe sua data de nascimento.');

    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
    if (!match) return fail('Use o formato dd/mm/aaaa. Exemplo: 15/08/2004');

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    if (month < 1 || month > 12) return fail(`Essa data não existe: o mês ${match[2]} é inválido.`);
    if (day < 1 || day > daysInMonth(month, year)) {
      if (month === 2 && day === 29) {
        return fail(`Essa data não existe: ${year} não é ano bissexto.`);
      }
      return fail(`Essa data não existe: o mês ${match[2]} não tem dia ${match[1]}.`);
    }
    if (year < 1900) return fail('Confira o ano: ele deve ser a partir de 1900.');

    const birth = new Date(year, month - 1, day);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (birth > todayMidnight) return fail('A data de nascimento não pode estar no futuro.');

    return ok();
  }

  /* ------------------------------------------------------------------ */
  /* Extras (não exigidos pelo desafio)                                  */
  /* ------------------------------------------------------------------ */
  function validateFullName(value) {
    const name = String(value ?? '').trim().replace(/\s+/g, ' ');
    if (!name) return fail('Informe seu nome completo.');
    if (/\d/.test(name)) return fail('O nome não pode conter números.');
    if (name.split(' ').length < 2) return fail('Informe nome e sobrenome.');
    return ok();
  }

  const api = {
    validatePhone,
    validateEmail,
    validateCPF,
    validateBirthDate,
    validateFullName,
    // utilitários expostos para testes
    _internal: { onlyDigits, hasLetters, isLeapYear, daysInMonth, cpfCheckDigit, VALID_DDDS },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Validators = api;
})(typeof window !== 'undefined' ? window : globalThis);
