/**
 * Comportamento da página: validação nos momentos certos, mensagens de erro
 * logo abaixo dos campos, máscaras e confirmação de envio.
 *
 * Depende de window.Validators (validators.js) e window.Masks (masks.js).
 */
(function () {
  'use strict';

  const { Validators, Masks } = window;
  const form = document.getElementById('form');
  if (!form || !Validators || !Masks) return;

  /* ---------------------------------------------------------------------- */
  /* Regras: data-validate do campo -> função de validação                  */
  /* ---------------------------------------------------------------------- */
  const RULES = {
    phone: Validators.validatePhone,         // obrigatório no desafio
    email: Validators.validateEmail,         // obrigatório no desafio
    cpf: Validators.validateCPF,             // obrigatório no desafio
    birthDate: Validators.validateBirthDate, // obrigatório no desafio
    fullName: Validators.validateFullName,   // extra
  };

  // Campos em que letra é erro na hora (não espera sair do campo).
  const NUMERIC_TYPES = new Set(['phone', 'cpf', 'birthDate']);

  const inputs = [...form.querySelectorAll('[data-validate]')];
  const terms = document.getElementById('termos');

  const fieldOf = (el) => el.closest('[data-field]');
  const errorOf = (el) => document.getElementById(`${el.id}-erro`);

  /* ---------------------------------------------------------------------- */
  /* Mostrar / limpar erro (aria-invalid e aria-describedby só com erro)    */
  /* ---------------------------------------------------------------------- */
  function render(el, result) {
    const field = fieldOf(el);
    const error = errorOf(el);

    field.classList.toggle('is-invalid', !result.valid);
    field.classList.toggle('is-valid', result.valid && el.type !== 'checkbox');
    error.textContent = result.message;

    if (result.valid) {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    } else {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', error.id);
    }
  }

  function clear(el) {
    fieldOf(el).classList.remove('is-invalid', 'is-valid', 'shake');
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
    errorOf(el).textContent = '';
    el.dataset.touched = '';
  }

  function validateInput(el) {
    const result = RULES[el.dataset.validate](el.value);
    render(el, result);
    return result.valid;
  }

  function validateTerms() {
    const valid = terms.checked;
    render(terms, { valid, message: valid ? '' : 'Você precisa aceitar os termos para se inscrever.' });
    return valid;
  }

  function shake(el) {
    const field = fieldOf(el);
    field.classList.remove('shake');
    void field.offsetWidth; // reinicia a animação
    field.classList.add('shake');
  }

  /* ---------------------------------------------------------------------- */
  /* Quando validar (Baymard / Smashing Magazine)                           */
  /*  - digitando pela 1ª vez: não incomoda (exceto letra em campo numérico) */
  /*  - ao sair do campo: valida                                            */
  /*  - depois do 1º aviso: revalida a cada tecla, o erro some ao corrigir  */
  /* ---------------------------------------------------------------------- */
  inputs.forEach((el) => {
    el.addEventListener('input', () => {
      if (el.dataset.mask) Masks.applyMask(el, el.dataset.mask);

      const field = fieldOf(el);
      const hasFeedback = field.classList.contains('is-invalid') || field.classList.contains('is-valid');
      const typedLetter = NUMERIC_TYPES.has(el.dataset.validate) && /[a-zA-ZÀ-ÿ]/.test(el.value);

      if (hasFeedback || typedLetter) validateInput(el);
    });

    el.addEventListener('blur', () => {
      if (el.value.trim() !== '' || el.dataset.touched) {
        el.dataset.touched = 'true';
        validateInput(el);
      }
    });
  });

  terms.addEventListener('change', () => {
    if (fieldOf(terms).classList.contains('is-invalid')) validateTerms();
  });

  /* ---------------------------------------------------------------------- */
  /* Aviso flutuante                                                        */
  /* ---------------------------------------------------------------------- */
  const toast = document.querySelector('[data-toast]');
  const toastText = document.querySelector('[data-toast-text]');
  let toastTimer;

  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
  }

  /* ---------------------------------------------------------------------- */
  /* Envio                                                                  */
  /* ---------------------------------------------------------------------- */
  const dialog = document.getElementById('sucesso');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const invalid = [];
    inputs.forEach((el) => {
      el.dataset.touched = 'true';
      if (!validateInput(el)) invalid.push(el);
    });
    if (!validateTerms()) invalid.push(terms);

    if (invalid.length) {
      invalid.forEach(shake);
      const n = invalid.length;
      showToast(n === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${n} campos.`);
      // Foca o primeiro problema (WebAIM)
      invalid[0].focus({ preventScroll: true });
      fieldOf(invalid[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    toast.hidden = true;
    dialog.querySelector('[data-success-name]').textContent =
      document.getElementById('nome').value.trim().split(/\s+/)[0];
    dialog.querySelector('[data-success-email]').textContent =
      document.getElementById('email').value.trim();

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else alert('Inscrição realizada!');
  });

  // Depois de concluir, começa do zero
  dialog.addEventListener('close', () => {
    form.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Cancelar: limpa campos e mensagens
  form.addEventListener('reset', () => {
    setTimeout(() => {
      inputs.forEach(clear);
      clear(terms);
      toast.hidden = true;
    });
  });
})();
