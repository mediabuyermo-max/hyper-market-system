(function () {
  var F = window.FEATURES, WA = window.WA, $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var boxes = {}, dlg = $('#dlg'), toast = $('#toast'), timer;
  $$('.pick input').forEach(function (i) { boxes[i.value] = i; });
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var countText = function (n) { return n === 1 ? 'ميزة واحدة' : n === 2 ? 'ميزتان' : n <= 10 ? ar(n) + ' مميزات' : ar(n) + ' ميزة'; };

  function say(t) {
    // inside an open dialog the note must live in the dialog, or it is hidden behind it
    (dlg.open ? dlg : document.body).appendChild(toast);
    toast.textContent = t; toast.classList.add('show');
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 4500);
  }

  function set(id, on) {
    if (!boxes[id]) return;
    boxes[id].checked = on;
    var need = F[id].needs;
    if (on && need && boxes[need] && !boxes[need].checked) {
      boxes[need].checked = true;
      say('«' + F[id].name + '» تحتاج إلى «' + F[need].name + '»، فأضفناها معها.');
    }
    if (!on) Object.keys(F).forEach(function (k) {
      if (F[k].needs === id && boxes[k] && boxes[k].checked) {
        boxes[k].checked = false;
        say('أزلنا «' + F[k].name + '» أيضًا، لأنها تحتاج إلى «' + F[id].name + '».');
      }
    });
    draw();
  }

  function chosen() { return Object.keys(boxes).filter(function (k) { return boxes[k].checked; }); }

  function message() {
    var c = chosen(), store = $('#store') ? $('#store').value.trim() : '';
    var t = 'السلام عليكم، أرغب في معرفة سعر «' + window.PRODUCT + '»' + (store ? ' لمتجر: ' + store : '') + '.\n\n• الباقة الأساسية';
    var by = {}, order = [];
    c.forEach(function (k) { var p = F[k].part; if (!by[p]) { by[p] = []; order.push(p); } by[p].push(F[k].name); });
    order.forEach(function (p) { t += '\n• ' + p + ': ' + by[p].join('، '); });
    return t;
  }

  function draw() {
    var c = chosen(), ul = $('#list');
    ul.textContent = '';
    var base = document.createElement('li');
    base.innerHTML = '<span>الباقة الأساسية</span>';
    ul.appendChild(base);
    var lastPart = '';
    c.forEach(function (k) {
      if (F[k].part !== lastPart) { lastPart = F[k].part; var h = document.createElement('li'); h.className = 'ph'; h.textContent = lastPart; ul.appendChild(h); }
      var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = F[k].name; b.textContent = 'إزالة'; b.type = 'button';
      b.setAttribute('aria-label', 'إزالة ' + F[k].name);
      b.onclick = function () { set(k, false); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
    $('#empty').hidden = c.length > 0;
    $('#count').textContent = c.length ? countText(c.length) : 'لا شيء بعد';
    $('#dockn').textContent = 'اخترت ' + (c.length === 2 ? 'ميزتين' : countText(c.length));
    $('#dock').classList.toggle('show', c.length > 0 && !slipSeen);
    var send = $('#send');
    if (send) send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    var cp = $('#copy'); if (cp) cp.hidden = c.length < 12;
  }

  var slipSeen = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    slipSeen = e[0].isIntersecting; $('#dock').classList.toggle('show', chosen().length > 0 && !slipSeen);
  }).observe($('#choose'));

  Object.keys(boxes).forEach(function (k) { boxes[k].checked = false; boxes[k].onchange = function () { set(k, boxes[k].checked); }; });
  if ($('#store')) $('#store').oninput = draw;

  $$('.label .open').forEach(function (b) {
    b.onclick = function () {
      var id = b.dataset.id;
      $('#dbody').innerHTML = '';
      $('#dbody').appendChild($('#t-' + id).content.cloneNode(true));
      var add = $('#dbody .add');
      var paint = function () { add.textContent = boxes[id].checked ? 'إزالة من اختياراتي' : 'أضِف إلى اختياراتي'; add.className = 'btn add' + (boxes[id].checked ? ' quiet' : ''); };
      add.onclick = function () { set(id, !boxes[id].checked); paint(); };
      paint();
      toast.classList.remove('show');
      dlg.showModal(); dlg.scrollTop = 0;
    };
  });
  $('#dclose').onclick = function () { dlg.close(); };
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
  dlg.addEventListener('close', function () { $('#dbody').innerHTML = ''; document.body.appendChild(toast); });

  var mock = $('#mock'), name = $('#bname');
  name.oninput = function () {
    var v = name.value.trim() || 'اسم متجرك';
    $('#mname').textContent = v;
    $('#mlogo').textContent = v.replace(/^ال/, '').charAt(0) || 'م';
  };
  $$('.sw button').forEach(function (b) {
    b.onclick = function () {
      mock.style.setProperty('--b', b.dataset.c);
      $$('.sw button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    };
  });
  if ($('#copy')) $('#copy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(message()) : Promise.reject()).then(function () { say('تم نسخ القائمة، الصقها في المحادثة.'); }, function () { say('تعذّر النسخ.'); }); };
  draw();
})();
