(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* Меню */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });
  $('#year').textContent = new Date().getFullYear();

  /* Калькулятор */
  var items = [
    { n: 'Електрика: розетка / вимикач', u: 'шт.', p: 150, d: 1 },
    { n: 'Встановлення світильника', u: 'шт.', p: 250, d: 1 },
    { n: 'Сантехніка: заміна змішувача', u: 'шт.', p: 450, d: 1 },
    { n: 'Встановлення унітаза', u: 'шт.', p: 1200, d: 1 },
    { n: 'Збірка меблів (шафа, ліжко)', u: 'шт.', p: 600, d: 1 },
    { n: 'Фарбування стін', u: 'м²', p: 120, d: 20 },
    { n: 'Укладання плитки', u: 'м²', p: 550, d: 5 },
    { n: 'Навішування полиць / ТВ', u: 'шт.', p: 200, d: 1 },
    { n: 'Встановлення міжкімнатних дверей', u: 'шт.', p: 1500, d: 1 }
  ];
  var list = $('#calcList'), fmt = new Intl.NumberFormat('uk-UA');
  items.forEach(function (it, i) {
    var row = document.createElement('div');
    row.className = 'crow';
    row.innerHTML =
      '<label><input type="checkbox" data-i="' + i + '"><span>' + it.n +
      '<small>від ' + fmt.format(it.p) + ' ₴ за ' + it.u + '</small></span></label>' +
      '<div class="qty"><button type="button" data-m="-1" aria-label="Менше">−</button>' +
      '<input type="number" min="1" max="999" value="' + it.d + '" aria-label="Кількість, ' + it.u + '">' +
      '<button type="button" data-m="1" aria-label="Більше">+</button></div>';
    list.appendChild(row);
  });

  function clampQty(inp) {
    var v = parseInt(inp.value, 10);
    if (isNaN(v) || v < 1) v = 1;
    if (v > 999) v = 999;
    inp.value = v; return v;
  }
  function calc() {
    var sum = 0, cnt = 0;
    list.querySelectorAll('.crow').forEach(function (row, i) {
      var on = row.querySelector('[type=checkbox]').checked;
      row.classList.toggle('on', on);
      if (on) { sum += items[i].p * clampQty(row.querySelector('[type=number]')); cnt++; }
    });
    $('#calcSum').textContent = fmt.format(sum) + ' ₴';
    $('#calcNote').textContent = cnt ? 'Обрано послуг: ' + cnt + '. Остаточна ціна — після огляду.' : 'Оберіть хоча б одну послугу';
    return { sum: sum, cnt: cnt };
  }
  list.addEventListener('input', calc);
  list.addEventListener('change', calc);
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]');
    if (!b) return;
    var inp = b.parentNode.querySelector('input');
    inp.value = (parseInt(inp.value, 10) || 1) + parseInt(b.dataset.m, 10);
    calc();
  });
  $('#calcOrder').addEventListener('click', function () {
    var picked = [];
    list.querySelectorAll('.crow.on').forEach(function (row, k) {
      var i = items.indexOf(items[+row.querySelector('[type=checkbox]').dataset.i]);
      picked.push(items[i].n + ' × ' + row.querySelector('[type=number]').value + ' ' + items[i].u);
    });
    if (picked.length) $('#fMsg').value = 'Розрахунок з калькулятора (' + $('#calcSum').textContent + '): ' + picked.join('; ');
  });
  calc();

  /* До / після */
  var range = $('#baRange'), before = $('#baBefore'), line = $('#baLine');
  function slide() {
    var v = range.value;
    before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
    line.style.left = v + '%';
  }
  range.addEventListener('input', slide); slide();

  /* Резервний фон, якщо фото не завантажилось */
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
  });

  /* Форма */
  var form = $('#orderForm'), ok = $('#success');
  function setErr(id, msg) {
    var f = document.getElementById(id);
    form.querySelector('[data-for=' + id + ']').textContent = msg;
    f.classList.toggle('invalid', !!msg);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fName').value.trim(), phone = $('#fPhone').value.trim();
    var digits = phone.replace(/\D/g, '');
    var bad = false;
    setErr('fName', name.length < 2 ? "Вкажіть ім'я" : ''); if (name.length < 2) bad = true;
    var phoneOk = /^(380\d{9}|0\d{9})$/.test(digits);
    setErr('fPhone', phoneOk ? '' : 'Введіть коректний номер, напр. +380 50 123 45 67'); if (!phoneOk) bad = true;
    if (bad) return;
    // Демо: бекенду немає, тому заявка нікуди не надсилається.
    form.hidden = true; ok.hidden = false;
    ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#again').addEventListener('click', function () {
    form.reset(); ['fName', 'fPhone'].forEach(function (i) { setErr(i, ''); });
    ok.hidden = true; form.hidden = false;
  });
})();
