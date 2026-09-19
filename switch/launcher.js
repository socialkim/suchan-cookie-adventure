/* Keep this launcher ES5 so unsupported browsers can display diagnostics. */
(function () {
  'use strict';
  var checks = document.getElementById('checks');
  var start = document.getElementById('start');
  var status = document.getElementById('status');
  var starting = false;
  checks.textContent = '';
  function check(label, passed, detail) {
    var item = document.createElement('li');
    item.textContent = (passed ? '확인: ' : '실패: ') + label + (detail ? ' — ' + detail : '');
    checks.appendChild(item);
    return passed;
  }
  function failure(message) {
    document.getElementById('error-text').textContent = message;
    document.getElementById('problem').style.display = 'block';
  }
  window.addEventListener('error', function (event) {
    if (starting) failure(event.message || '스크립트를 실행하지 못했습니다.');
  });
  window.addEventListener('unhandledrejection', function () {
    if (starting) failure('비동기 작업에 실패했습니다. 페이지를 다시 열어주세요.');
  });

  // The game uses these ES2016/2017 helpers. Do not require module support.
  if (!Object.values) Object.values = function (object) {
    return Object.keys(object).map(function (key) { return object[key]; });
  };
  if (!Object.entries) Object.entries = function (object) {
    return Object.keys(object).map(function (key) { return [key, object[key]]; });
  };
  if (!String.prototype.padStart) Object.defineProperty(String.prototype, 'padStart', { configurable: true, writable: true, value: function (length, fill) {
    var value = String(this), padding = '', unit = fill === undefined ? ' ' : String(fill);
    if (!unit || length <= value.length) return value;
    while (padding.length < length - value.length) padding += unit;
    return padding.slice(0, length - value.length) + value;
  } });
  if (!Array.prototype.includes) Object.defineProperty(Array.prototype, 'includes', { configurable: true, writable: true, value: function (value, from) {
    var index = Number(from) || 0;
    index = index < 0 ? Math.ceil(index) : Math.floor(index);
    if (index < 0) index = Math.max(0, this.length + index);
    for (; index < this.length; index++) if (this[index] === value || (this[index] !== this[index] && value !== value)) return true;
    return false;
  } });

  var canvasOK = false, storageOK = false, syntaxOK = false;
  try { canvasOK = !!document.createElement('canvas').getContext('2d'); } catch (ignore) {}
  try { syntaxOK = new Function('class A {}; const f = (x) => x; return f(1);')() === 1; } catch (ignore) {}
  var prefix = 'cookie_switch_trial:';
  try {
    var storage = window.localStorage;
    var key = prefix + 'probe:' + Date.now();
    storage.setItem(key, 'ok');
    storageOK = storage.getItem(key) === 'ok';
    storage.removeItem(key);
    window.cookieTrialStorage = {
      getItem: function (name) { return storage.getItem(prefix + name); },
      setItem: function (name, value) { storage.setItem(prefix + name, value); },
      removeItem: function (name) { storage.removeItem(prefix + name); }
    };
  } catch (ignore) {}
  var apiOK = !!(window.Promise && window.Map && window.Set && window.Symbol && Object.assign && Array.from && Array.prototype.find && Array.prototype.findIndex && String.prototype.includes && window.requestAnimationFrame);
  check('2D 화면 표시', canvasOK);
  check('자바스크립트 기본 문법과 기능', syntaxOK && apiOK);
  check('현재 창에서 저장 읽기·쓰기', storageOK, '창을 닫은 뒤 보존 여부는 별도 확인 필요');
  var audioOK = !!(window.AudioContext || window.webkitAudioContext);
  check('소리 API', audioOK, audioOK ? '실제 재생은 게임에서 확인' : '소리 없이 시도 가능');
  document.getElementById('details').textContent = '진단: ' + navigator.userAgent + ' / 화면 ' + window.innerWidth + '×' + window.innerHeight;
  start.disabled = !(canvasOK && syntaxOK && apiOK && storageOK);
  status.textContent = start.disabled ? '필수 기능이 없어 이 브라우저에서는 실행을 진행할 수 없습니다.' : '기본 확인 완료. 시작 후 타이틀 → 프로필 → 모험이 열리는지 확인하세요.';
  start.onclick = function () {
    if (starting || start.disabled) return;
    starting = true;
    // Silence by default in this separate save namespace; game toggles remain available.
    try {
      window.cookieTrialStorage.setItem('cookie_adv_v3_music', '0');
      window.cookieTrialStorage.setItem('cookie_adv_v3_sfx', '0');
    } catch (error) { failure('저장 공간을 쓸 수 없습니다.'); return; }
    document.getElementById('launcher').style.display = 'none';
    document.getElementById('game').style.display = 'block';
    document.getElementById('play-note').style.display = 'block';
    document.body.style.overflow = 'hidden';
    var script = document.createElement('script');
    script.src = '../switch/game.js';
    script.onerror = function () { failure('게임 파일을 내려받지 못했습니다. 인터넷 연결을 확인하세요.'); };
    document.body.appendChild(script);
    window.setTimeout(function () {
      if (!window.__cookieTrialGame || !window.__cookieTrialGame.isBooted) {
        failure('게임 시작을 확인하지 못했습니다. 브라우저 호환성 또는 네트워크 문제일 수 있습니다.');
      }
    }, 45000);
  };
}());
