(() => {
  'use strict';

  document.documentElement.classList.remove('no-js');
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const dialog = document.querySelector('#order-dialog');
  const form = document.querySelector('#order-form');
  const status = document.querySelector('#form-status');
  const copy = document.querySelector('.copy-message');
  const manualCopy = document.querySelector('.manual-copy');
  const options = document.querySelector('.messenger-options');
  const whatsappLink = document.querySelector('.whatsapp-link');
  const viberLink = document.querySelector('.viber-link');
  const phone = document.querySelector('.phone').getAttribute('href').replace('tel:', '');
  const whatsappNumber = phone.replace(/\D/g, '');
  const viberUrl = 'viber://chat?number=' + encodeURIComponent(phone);
  document.querySelector('.whatsapp-contact').href = 'https://wa.me/' + whatsappNumber;
  document.querySelector('.viber-contact').href = viberUrl;
  let lastTrigger = null;
  let message = '';
  let closeTimer = null;

  function closeDialog() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }
    dialog.classList.add('is-closing');
    closeTimer = window.setTimeout(() => {
      dialog.close();
      dialog.classList.remove('is-closing');
      closeTimer = null;
    }, 220);
  }

  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }

  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !navigation.contains(event.target)) closeMenu();
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', closeMenu);

  function resetMessageActions() {
    status.textContent = '';
    copy.hidden = true;
    manualCopy.hidden = true;
    manualCopy.value = '';
    options.hidden = true;
    whatsappLink.removeAttribute('href');
    viberLink.removeAttribute('href');
    message = '';
  }

  document.querySelectorAll('[data-order]').forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      lastTrigger = button;
      form.elements.type.value = button.dataset.type || '';
      resetMessageActions();
      closeMenu();
      dialog.classList.remove('is-closing');
      dialog.showModal();
    });
  });
  document.querySelector('.close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeDialog();
  });
  dialog.addEventListener('close', () => {
    if (closeTimer !== null) window.clearTimeout(closeTimer);
    closeTimer = null;
    dialog.classList.remove('is-closing');
    if (lastTrigger && lastTrigger.getClientRects().length) lastTrigger.focus();
  });

  form.addEventListener('input', () => {
    form.elements.name.setCustomValidity('');
    if (message) resetMessageActions();
  });
  form.addEventListener('change', () => {
    if (message) resetMessageActions();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    if (!name) {
      form.elements.name.setCustomValidity('Вкажіть ваше ім’я.');
      form.elements.name.reportValidity();
      return;
    }
    message = `Вітаю, DAVA! Хочу замовити меблі.\nІм’я: ${name}\nТип: ${data.get('type') || 'Потрібно уточнити'}\nДеталі: ${String(data.get('details') || '').trim() || 'Обговоримо в повідомленні'}`;
    whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    viberLink.href = viberUrl;
    options.hidden = false;
    copy.hidden = false;
    status.textContent = 'Оберіть месенджер. Viber відкриє чат без тексту повідомлення.';
    options.querySelector('a').focus();
  });
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(message);
      status.textContent = 'Текст скопійовано.';
    } catch {
      manualCopy.value = message;
      manualCopy.hidden = false;
      status.textContent = 'Виділіть і скопіюйте текст нижче.';
      manualCopy.focus();
      manualCopy.select();
    }
  });
})();
