// 이벤트가 확정되면 아래 두 값을 채우면 접수가 열립니다.
// OPEN: 접수 시작 여부, SCRIPT_URL: 신청을 받을 구글 스크립트 주소
var OPEN = false;
var SCRIPT_URL = '';

(function () {
  var form = document.getElementById('form'), msg = document.getElementById('msg'), btn = document.getElementById('submit');
  var source = (new URLSearchParams(location.search).get('from') || '직접 접속').slice(0, 50);
  function val(id) { return document.getElementById(id).value.trim(); }
  function show(text, id) {
    msg.textContent = text; msg.hidden = false;
    var el = id && document.getElementById(id);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }
  form.addEventListener('input', function (e) { msg.hidden = true; e.target.removeAttribute('aria-invalid'); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.hidden = true;
    var picked = form.querySelector('input[name=type]:checked');
    var spot = form.querySelector('input[name=place]:checked');
    var home = form.querySelector('input[name=region]:checked');
    var d = { name: val('name'), phone: val('phone').replace(/\s/g, ''), age: val('age'), region: home ? home.value : '', date: val('date'), place: spot ? spot.value : '', type: picked ? picked.value : '', worry: val('worry') };
    if (!d.type) return show('받고 싶은 처방을 골라 주세요.', 'type-tarot');
    if (!d.name) return show('이름을 입력해 주세요.', 'name');
    if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(d.phone)) return show('연락처를 010-0000-0000 형식으로 입력해 주세요.', 'phone');
    if (!/^[1-9]\d?$/.test(d.age)) return show('만 나이를 숫자로 입력해 주세요.', 'age');
    if (+d.age < 20 || +d.age > 39) return show('이번 이벤트는 만 20~39세만 신청할 수 있어요.', 'age');
    if (!d.date) return show('희망 날짜를 골라 주세요.', 'date');
    if (d.date < '2027-01-01' || d.date > '2027-02-28') return show('희망 날짜는 2027년 1월과 2월 중에서 골라 주세요.', 'date');
    if (!d.region) return show('거주 지역을 골라 주세요.', 'region-1');
    if (d.region === '그 외') return show('이번 이벤트는 서울·경기에 사는 분만 신청할 수 있어요.', 'region-1');
    if (!d.place) return show('희망 장소를 골라 주세요.', 'place-1');
    if (!d.worry) return show('상담받고 싶은 고민을 입력해 주세요.', 'worry');
    if (!document.getElementById('agree').checked) return show('개인정보 수집·이용에 동의해 주세요.', 'agree');
    if (!OPEN || !SCRIPT_URL) return show('시안이라 아직 접수되지 않아요. 입력하신 내용은 어디에도 전송되지 않았어요.');

    d.agree = '동의';
    d.source = '운세처방소 이벤트 / ' + source;
    btn.disabled = true; btn.textContent = '보내는 중…';
    fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var stop = res && { duplicate: '이미 신청하신 연락처예요. 확인 후 연락드릴게요.', full: '선착순 27명이 모두 찼어요. 관심 가져 주셔서 고마워요.' }[res.result];
        if (stop) { show(stop); btn.textContent = res.result === 'full' ? '마감됐어요' : '신청 완료'; return; }
        if (!res || res.result !== 'success') throw new Error('fail');
        form.hidden = true;
        var done = document.getElementById('done');
        done.hidden = false; done.focus();
      })
      .catch(function () {
        show('접수 중에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
        btn.disabled = false; btn.textContent = '무료 상담 신청하기';
      });
  });
})();
