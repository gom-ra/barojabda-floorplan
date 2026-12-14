if ('serviceWorker' in navigator) {
  const notice = document.querySelector('#toast');
  function showUpdate() {
    notice.textContent = '새 버전 준비 완료. 작업을 저장하고 앱 창을 모두 닫은 뒤 다시 열어 주세요.';
    notice.classList.add('show');
    clearTimeout(notice._x);
    notice._x = setTimeout(() => notice.classList.remove('show'), 6500);
  }
  navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(registration => {
    if (registration.waiting && navigator.serviceWorker.controller) showUpdate();
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate();
      });
    });
    navigator.serviceWorker.ready.then(() => {
      const footer = document.querySelector('footer');
      footer.title = '오프라인 사용 준비 완료';
    });
  }).catch(error => console.warn('오프라인 준비 실패', error));
}

