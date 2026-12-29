(() => {
  const PHONE_WA = '966579027365';
  const PHONE_LOCAL = '0579027365';

  // Sticky Header Elevation
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Toast Notification
  const toastEl = document.getElementById('toast');
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  // Copy Phone Number Buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || PHONE_LOCAL;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`تم نسخ رقم التواصل: ${text}`);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(`تم نسخ رقم التواصل: ${text}`);
      }
    });
  });

  // Service Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      serviceCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const visible = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  // Quick Quote / WhatsApp Message Builder
  const quoteForm = document.getElementById('quoteForm');
  const serviceType = document.getElementById('serviceType');
  const areaLabel = document.getElementById('areaLabel');
  const areaRange = document.getElementById('areaRange');
  const areaInput = document.getElementById('areaInput');
  const areaReadout = document.getElementById('areaReadout');
  const areaUnit = document.getElementById('areaUnit');
  const districtInput = document.getElementById('districtInput');
  const timingSelect = document.getElementById('timingSelect');
  const needPadding = document.getElementById('needPadding');
  const needRemoval = document.getElementById('needRemoval');
  const messagePreview = document.getElementById('messagePreview');

  function syncUnitMode() {
    if (!serviceType || !areaLabel || !areaUnit || !areaRange || !areaInput) return;
    const isStairs = serviceType.value === 'موكيت درج';
    if (isStairs) {
      areaLabel.textContent = 'عدد الدرجات التقريبي';
      areaUnit.textContent = 'درجة';
      areaRange.min = '5';
      areaRange.max = '80';
      areaRange.step = '1';
      if (Number(areaInput.value) > 80 || Number(areaInput.value) < 5) {
        areaInput.value = '18';
        areaRange.value = '18';
      }
    } else {
      areaLabel.textContent = 'المساحة التقريبية (متر مربع)';
      areaUnit.textContent = 'م²';
      areaRange.min = '10';
      areaRange.max = '1000';
      areaRange.step = '5';
      if (Number(areaInput.value) < 10) {
        areaInput.value = '100';
        areaRange.value = '100';
      }
    }
    updatePreview();
  }

  function buildWhatsAppMessage() {
    const type = serviceType ? serviceType.value : 'موكيت';
    const qty = areaInput ? areaInput.value || 'غير محدد' : 'غير محدد';
    const unit = areaUnit ? areaUnit.textContent : 'م²';
    const district = districtInput && districtInput.value.trim()
      ? districtInput.value.trim()
      : 'الرياض (سيتم تحديد الحي)';
    const timing = timingSelect ? timingSelect.value : 'في أقرب وقت ممكن';

    const extras = [];
    if (needPadding && needPadding.checked) extras.push('مع تركيب لباد عازل');
    if (needRemoval && needRemoval.checked) extras.push('مع إزالة الفرش القديم');

    const lines = [
      'السلام عليكم ورحمة الله،',
      'أرغب في الاستفسار وحجز معاينة لخدمة تركيب:',
      `• الخدمة: ${type}`,
      `• القياس التقريبي: ${qty} ${unit}`,
      `• الموقع: حي ${district} - الرياض`,
      `• الموعد المفضل: ${timing}`,
    ];
    if (extras.length > 0) {
      lines.push(`• إضافات: ${extras.join(' + ')}`);
    }
    return lines.join('\n');
  }

  function updatePreview() {
    if (areaReadout && areaInput) {
      areaReadout.textContent = areaInput.value || '0';
    }
    if (messagePreview) {
      messagePreview.textContent = buildWhatsAppMessage();
    }
  }

  if (areaRange && areaInput) {
    areaRange.addEventListener('input', () => {
      areaInput.value = areaRange.value;
      updatePreview();
    });
    areaInput.addEventListener('input', () => {
      const val = Number(areaInput.value);
      if (!Number.isNaN(val)) {
        const clamped = Math.min(Number(areaRange.max), Math.max(Number(areaRange.min), val));
        areaRange.value = String(clamped);
      }
      updatePreview();
    });
  }

  [serviceType, districtInput, timingSelect, needPadding, needRemoval].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', () => {
      if (el === serviceType) syncUnitMode();
      else updatePreview();
    });
  });

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = encodeURIComponent(buildWhatsAppMessage());
      const url = `https://wa.me/${PHONE_WA}?text=${text}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast('جاري فتح واتساب بالرسالة الجاهزة...');
    });
  }

  updatePreview();

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!trigger || !answer) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        const otherAns = other.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.style.maxHeight = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // Image Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      const siblingImg = btn.parentElement ? btn.parentElement.querySelector('img') : null;
      const src = btn.getAttribute('data-lightbox') || (siblingImg ? siblingImg.currentSrc || siblingImg.src : '');
      const caption = btn.getAttribute('data-caption') || (siblingImg ? siblingImg.alt : '');
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCaption.textContent = caption;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
