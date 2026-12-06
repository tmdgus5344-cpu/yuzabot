/* 취준섬 공부 음악: 화면 왼쪽 위에 떠 있는 음소거 버튼 + 소리 크기 막대
   - home.html은 맨 아래에서 이 파일을 한 줄로 불러오기만 해요. 홈페이지의 배치·글자·기능은 하나도 바꾸지 않아요.
   - 음악 파일은 저장소 맨 위의 study.mp3. 이 파일이나 study.mp3가 없으면 버튼이 안 나타나고 홈페이지는 그대로예요.
   - 버튼은 화면 위에 떠 있기만 하고(다른 내용을 밀지 않아요), 로고·탭 글자를 가리지 않는 자리를 스스로 찾아가요.
   - 소리 크기 막대는 버튼에 마우스를 올리거나 키보드(Tab)로 가면 옆으로 나와요. 휴대폰은 기기 버튼으로 소리를 조절해요. */
(function () {
  'use strict';
  if (window.__chwijunMusic) return;
  window.__chwijunMusic = true;

  var doc = document, root = doc.documentElement;
  var SRC = 'study.mp3';
  var KEY = 'chwijun-music';
  var GAP = 6;           // 화면 가장자리와 버튼 사이(px). 로고 그림과 15px쯤 떨어져요
  var PILL = 40;         // 버튼 칸 높이(px)
  var GAP_S = 3, PILL_S = 34;   // 휴대폰(폭 600px 이하)

  var css = [
    '.cm{position:fixed;top:6px;left:6px;z-index:57;display:flex;align-items:center;height:40px;padding:3px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:rgba(6,20,33,.86);box-shadow:0 6px 18px rgba(0,0,0,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:top .2s ease}',
    '.cm[hidden]{display:none}',
    '.cm-btn{flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:#F0C25A;color:#0E2230;cursor:pointer;transition:background .15s ease}',
    '.cm-btn:hover{background:#F6DA8E}',
    '.cm-btn:focus-visible{outline:3px solid #F6DA8E;outline-offset:2px}',
    '.cm-ic{width:19px;height:19px}',
    '.cm-ic--off{display:none}',
    '.cm.is-off .cm-ic--on{display:none}',
    '.cm.is-off .cm-ic--off{display:block}',
    '.cm.is-off .cm-btn{background:#2A3E4C;color:#C9D6DB}',
    '.cm.is-wait .cm-btn{animation:cm-pulse 1.6s ease-in-out infinite}',
    '@keyframes cm-pulse{0%,100%{box-shadow:0 0 0 0 rgba(240,194,90,.6)}50%{box-shadow:0 0 0 9px rgba(240,194,90,0)}}',
    '.cm-vol{width:0;margin:0;opacity:0;accent-color:#F0C25A;cursor:pointer;transition:width .2s ease,opacity .2s ease,margin .2s ease}',
    '.cm:hover .cm-vol,.cm.is-key .cm-vol{width:88px;margin:0 10px 0 8px;opacity:1}',
    '.cm-vol:focus-visible{outline:2px solid #F6DA8E;outline-offset:4px;border-radius:4px}',
    '@media (hover:none){.cm:hover .cm-vol{width:0;margin:0;opacity:0}}',
    '@media (max-width:600px){.cm{left:3px;height:34px;padding:1px}.cm-btn{width:30px;height:30px}.cm-ic{width:17px;height:17px}}',
    '@media (prefers-reduced-motion:reduce){.cm,.cm-vol{transition:none}.cm.is-wait .cm-btn{animation:none}}'
  ].join('\n');

  var ICON_ON = '<svg class="cm-ic cm-ic--on" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 9.3h3.4l5.1-4.2v13.8l-5.1-4.2H3.5z" fill="currentColor"/><path d="M15.4 8.7a4.6 4.6 0 0 1 0 6.6M18 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_OFF = '<svg class="cm-ic cm-ic--off" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 9.3h3.4l5.1-4.2v13.8l-5.1-4.2H3.5z" fill="currentColor"/><path d="M15.6 9.4l5.2 5.2M20.8 9.4l-5.2 5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function start() {
    var audio = doc.createElement('audio');
    if (typeof audio.play !== 'function') return;

    var style = doc.createElement('style');
    style.textContent = css;
    doc.head.appendChild(style);

    var box = doc.createElement('div');
    box.className = 'cm';
    box.id = 'study-music';
    box.hidden = true;     // 음악 파일을 읽을 수 있을 때만 보여 줘요
    box.innerHTML =
      '<button type="button" class="cm-btn" aria-pressed="false" aria-label="공부 음악 끄기" title="공부 음악 끄기">' + ICON_ON + ICON_OFF + '</button>' +
      '<input type="range" class="cm-vol" min="0" max="100" step="5" value="30" aria-label="공부 음악 소리 크기">';
    doc.body.appendChild(box);
    var btn = box.querySelector('.cm-btn'), vol = box.querySelector('.cm-vol');

    audio.src = SRC;
    audio.loop = true;
    audio.preload = 'metadata';
    audio.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(audio);

    // ---------- 켜기·끄기·소리 크기 ----------
    var st = { muted: false, vol: 30 }, waiting = false;
    try {
      var saved = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved.vol === 'number') {
        st.vol = Math.max(0, Math.min(100, Math.round(saved.vol)));
        st.muted = !!saved.muted;
      }
    } catch (e) { /* 기억 못 해도 기본값(소리 30%)으로 들어요 */ }
    function save() { try { window.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } }
    function off() { return st.muted || st.vol === 0; }
    function paint() {
      box.classList.toggle('is-off', off());
      box.classList.toggle('is-wait', waiting && !off());
      var label = off() ? '공부 음악 켜기' : (waiting ? '공부 음악 틀기' : '공부 음악 끄기');
      btn.setAttribute('aria-label', label);
      btn.title = label;
      btn.setAttribute('aria-pressed', off() ? 'true' : 'false');
      vol.value = String(st.vol);
      vol.setAttribute('aria-valuetext', '소리 ' + st.vol + '%');
    }
    function apply() {
      try { audio.volume = st.vol / 100; } catch (e) { /* 휴대폰은 기기 버튼으로 소리를 조절해요 */ }
      audio.muted = off();
    }
    // 브라우저는 사용자가 화면을 한 번 누르기 전에는 소리를 못 내게 막아요. 막히면 처음 누를 때 틀어요.
    function tryPlay() {
      if (off()) { paint(); return; }
      var p = null;
      try { p = audio.play(); } catch (e) { p = null; }
      if (p && typeof p.then === 'function') {
        p.then(function () { waiting = false; paint(); }, function () { waiting = true; paint(); });
      } else {
        waiting = audio.paused;
        paint();
      }
    }
    function onFirst() { if (audio.paused && !off()) tryPlay(); }
    ['pointerdown', 'keydown', 'touchend'].forEach(function (t) { doc.addEventListener(t, onFirst, { passive: true }); });
    // 다랭이쌤 창(안쪽 화면)을 눌러도 여기로는 알림이 안 와서, 그 창으로 초점이 옮겨 갈 때 한 번 더 틀어 봐요
    window.addEventListener('blur', function () { setTimeout(onFirst, 0); });

    btn.addEventListener('click', function () {
      if (waiting && !off()) { tryPlay(); return; }        // 막혀 있던 음악을 트는 첫 클릭(끄지 않아요)
      if (off()) {
        st.muted = false;
        if (st.vol === 0) st.vol = 30;
        apply(); save(); tryPlay();
      } else {
        st.muted = true;
        apply(); save(); paint();
      }
    });
    vol.addEventListener('input', function () {
      st.vol = Math.max(0, Math.min(100, parseInt(vol.value, 10) || 0));
      if (st.vol > 0) st.muted = false;                     // 막대를 올리면 음소거도 풀려요
      apply(); save();
      if (!off() && audio.paused) tryPlay(); else paint();
    });
    // 키보드(Tab)로 왔을 때도 막대가 보여요
    box.addEventListener('focusin', function (e) {
      var t = e.target;
      var key = false;
      try { key = t.matches(':focus-visible'); } catch (err) { key = false; }
      box.classList.toggle('is-key', key);
    });
    box.addEventListener('focusout', function () { setTimeout(function () { if (!box.contains(doc.activeElement)) box.classList.remove('is-key'); }, 0); });

    audio.addEventListener('playing', function () { waiting = false; paint(); });
    audio.addEventListener('error', function () { box.hidden = true; });
    audio.addEventListener('loadedmetadata', function () { if (box.hidden) { box.hidden = false; place(); } });

    // ---------- 자리 잡기: 홈페이지 내용은 그대로 두고, 버튼이 글자를 가리지 않는 곳으로 ----------
    // 맨 위에서는 로고 왼쪽 위 빈 하늘에, 탭 줄이 화면 위에 붙으면 그 줄 안(자리가 없으면 줄 바로 아래)에 있어요.
    function zoom() { return (typeof window.pageZoom === 'function' && window.pageZoom()) || 1; }
    var bar = doc.querySelector('.tabbar-wrap');
    var firstTab = doc.querySelector('.tab');
    var ticking = false;
    function place() {
      ticking = false;
      if (box.hidden) return;
      var z = zoom();
      var small = window.matchMedia && window.matchMedia('(max-width:600px)').matches;
      var edge = small ? GAP_S : GAP, h = small ? PILL_S : PILL;
      var top = edge;
      if (bar) {
        var br = bar.getBoundingClientRect();
        var room = false;                                     // 첫 탭 글자 앞에 버튼이 들어갈 빈자리가 있나요?
        if (firstTab) {
          var tr = firstTab.getBoundingClientRect();
          var pad = parseFloat(window.getComputedStyle(firstTab).paddingLeft) || 0;
          room = tr.left + pad * z >= (edge + h + 8) * z;
        }
        if (room) {
          if (br.top <= 1 && br.bottom > 0) top = Math.max(0, (br.height / z - h) / 2);   // 탭 줄 왼쪽 빈자리 한가운데
        } else if (br.top < (edge + h + 8) * z && br.bottom > 0) {
          top = Math.max(edge, br.bottom / z + 8);            // 자리가 없으면 탭 줄 바로 아래로 비켜요
        }
      }
      box.style.top = Math.round(top) + 'px';
    }
    function queue() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(place);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    // 다랭이쌤 창을 열고 닫으면 탭 줄 자리가 바뀌어서 다시 자리를 잡아요
    if (window.MutationObserver) new window.MutationObserver(queue).observe(root, { attributes: true, attributeFilter: ['class', 'style'] });

    apply();
    paint();
    tryPlay();
    place();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
