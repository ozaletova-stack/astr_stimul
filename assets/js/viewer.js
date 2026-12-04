(function () {
  function init(root) {
    const dialog = root.querySelector('.stimul-lightbox');
    if (!dialog || dialog.dataset.initialized === 'true') return;
    dialog.dataset.initialized = 'true';
    const large = dialog.querySelector('.stimul-lightbox-image');
    const caption = dialog.querySelector('.stimul-lightbox-caption');
    const close = dialog.querySelector('.stimul-lightbox-close');
    const prev = dialog.querySelector('.stimul-lightbox-prev');
    const next = dialog.querySelector('.stimul-lightbox-next');
    const photos = Array.from(root.querySelectorAll('#photos [data-stimul-zoom]'));
    let trigger = null;
    let currentIndex = -1;
    let touchStartX = null;

    function showImage(img) {
      large.src = img.currentSrc || img.src;
      large.alt = img.alt || 'Фотография';
      caption.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || img.alt || '';
    }
    function navigate(step) {
      if (currentIndex < 0 || photos.length < 2) return;
      currentIndex = (currentIndex + step + photos.length) % photos.length;
      showImage(photos[currentIndex]);
    }
    function closeDialog() {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    function openPhoto(img) {
      trigger = img;
      currentIndex = photos.indexOf(img);
      const gallery = currentIndex !== -1 && photos.length > 1;
      prev.hidden = !gallery;
      next.hidden = !gallery;
      showImage(img);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      close.focus();
    }
    root.addEventListener('click', e => {
      const img = e.target.closest('[data-stimul-zoom]');
      if (img && root.contains(img)) openPhoto(img);
    });
    root.addEventListener('keydown', e => {
      const img = e.target.closest('[data-stimul-zoom]');
      if (img && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openPhoto(img);
      }
    });
    prev.addEventListener('click', () => navigate(-1));
    next.addEventListener('click', () => navigate(1));
    close.addEventListener('click', closeDialog);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(); });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' && currentIndex !== -1) { e.preventDefault(); navigate(-1); }
      if (e.key === 'ArrowRight' && currentIndex !== -1) { e.preventDefault(); navigate(1); }
    });
    dialog.addEventListener('touchstart', e => {
      touchStartX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    dialog.addEventListener('touchend', e => {
      if (touchStartX === null || currentIndex === -1 || e.changedTouches.length !== 1) return;
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 45) navigate(diff < 0 ? 1 : -1);
      touchStartX = null;
    }, { passive: true });
    dialog.addEventListener('close', () => {
      large.removeAttribute('src');
      currentIndex = -1;
      touchStartX = null;
      if (trigger) trigger.focus();
    });
  }
  document.querySelectorAll('[data-component="stimul-astrakhan-case"]').forEach(init);
})();
