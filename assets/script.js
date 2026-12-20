(function ($) {
  'use strict';

  // data background
  $('[data-background]').each(function () {
    $(this).css({
      'background-image': 'url(' + $(this).data('background') + ')'
    });
  });

  // collapse
  $('.collapse').on('shown.bs.collapse', function () {
    $(this).parent().find('.ti-plus').removeClass('ti-plus').addClass('ti-minus');
  }).on('hidden.bs.collapse', function () {
    $(this).parent().find('.ti-minus').removeClass('ti-minus').addClass('ti-plus');
  });

  // match height
  if ($.fn.matchHeight) {
    $('.match-height').matchHeight({
      byRow: true,
      property: 'height',
      target: null,
      remove: false
    });
  }
  
})(jQuery);

/* ===================================
   دۆخی تاریک و ڕووناک (Dark / Light Mode)
   - پاشەکەوت دەکرێت لە localStorage
   - بەپێی ڕەخساری سیستەمی بەکارهێنەر دەست پێدەکات
   =================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var STORAGE_KEY = 'theme';

  function currentTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) { /* private mode */ }
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    // ئەگەر بەکارهێنەر هەڵنەبژاردووە، بەپێی سیستەمی ئەو
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    docEl.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) { /* private mode */ }
    // نوێکردنەوەی ئایکۆنەکان
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'گۆڕین بۆ دۆخی ڕووناک' : 'گۆڕین بۆ دۆخی تاریک');
    });
  }

  // هەموو دوگمەکانی .theme-toggle بە Event Delegation
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.theme-toggle');
    if (btn) {
      var next = docEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    }
  });

  // ڕەخساری سیستەم بە زیندوویی بەدواداچوون بکە (تاکە کات بەکارهێنەر خۆی هەڵنەبژاردووە)
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      var saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch (err) { /* private mode */ }
      if (!saved) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  applyTheme(currentTheme());
})();

/* ===================================
   ناوباری جێگیر لە کاتی سکرۆڵکردندا
   (تەنها بۆ لاپەڕەی سەرەتا — بانەرەکە)
   =================================== */
(function () {
  'use strict';

  var bannerHeader = document.querySelector('header.banner');
  if (!bannerHeader) return;

  var nav = bannerHeader.querySelector('.navbar');
  if (!nav) return;

  var THRESHOLD = 60;
  var ticking = false;

  function onScroll() {
    var scrolled = window.scrollY > THRESHOLD;
    if (scrolled && !nav.classList.contains('navbar-fixed')) {
      nav.classList.add('navbar-fixed');
      // قەرەبووکردنەوەی بەرزی ناوبار بۆ ڕێگرتن لە بازدانی پەڕەکە
      document.body.style.paddingTop = nav.offsetHeight + 'px';
    } else if (!scrolled && nav.classList.contains('navbar-fixed')) {
      nav.classList.remove('navbar-fixed');
      document.body.style.paddingTop = '';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  // ئەگەر لاپەڕەکە لە ناوەڕاستی سکرۆڵکردندا کرایەوە
  onScroll();
})();

/* ===================================
   ئەفێکتی تایپکردن — وەسفی تایبەتمەندییەکان (دوو زمانە)
   =================================== */
(function () {
  'use strict';

  var el = document.querySelector('.typing-text');
  if (!el) return;

  var kuPhrases = [
    'وەرگێڕانی ڕاستەوخۆ بۆ زیاتر لە ٢٠٠ زمان',
    'دروستکردنی ڕووکاری تایبەت بە وێنەی خۆت',
    'گۆڕینی شێوەی ئیمۆجییەکان',
    'سەدان زیکر و کورتە ئایەت',
    'گۆڕینی شوێنی پیت و دوگمەکان',
    'هەڵگرتنی لەبەرگیراوەکان (Clipboard)',
    'قەبارەی فۆنت و دوگمەکان بە دڵی خۆت'
  ];

  var enPhrases = [
    'Direct translation for over 200 languages',
    'Create custom themes with your own photo',
    'Change emoji styles and designs',
    'Hundreds of dhikr and short Quranic verses',
    'Change key layouts and positions',
    'Clipboard history management',
    'Custom font size and key dimensions'
  ];

  var TYPE_MS = 120;     // خێرایی نووسین (خاوتر و شیرینتر)
  var DELETE_MS = 55;    // خێرایی سڕینەوە
  var HOLD_MS = 2000;    // وەستان پێش سڕینەوە
  var GAP_MS = 500;      // وەستان لە نێوان دەقەکان

  var currentPhrases = document.documentElement.lang === 'en' ? enPhrases : kuPhrases;
  var phraseIndex = 0;
  var charPos = 0;
  var deleting = false;

  function tick() {
    var lang = document.documentElement.lang;
    var targetPhrases = lang === 'en' ? enPhrases : kuPhrases;
    if (currentPhrases !== targetPhrases) {
      currentPhrases = targetPhrases;
      phraseIndex = 0;
      charPos = 0;
      deleting = false;
      el.textContent = '';
    }

    var phrase = currentPhrases[phraseIndex];

    if (!deleting) {
      charPos++;
      el.textContent = phrase.slice(0, charPos);

      if (charPos === phrase.length) {
        deleting = true;
        setTimeout(tick, HOLD_MS);
        return;
      }
      setTimeout(tick, TYPE_MS);
    } else {
      charPos--;
      el.textContent = phrase.slice(0, charPos);

      if (charPos === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % currentPhrases.length;
        setTimeout(tick, GAP_MS);
        return;
      }
      setTimeout(tick, DELETE_MS);
    }
  }

  tick();
})();

/* ===================================
   داخستنی مۆدال بە دوگمەی داخستن (Close / x)
   =================================== */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-dismiss="modal"]');
    if (btn) {
      var modal = btn.closest('.modal');
      if (modal) {
        if (typeof jQuery !== 'undefined' && jQuery.fn.modal) {
          jQuery(modal).modal('hide');
        } else {
          modal.classList.remove('show');
          modal.style.display = 'none';
          document.body.classList.remove('modal-open');
          var backdrop = document.querySelector('.modal-backdrop');
          if (backdrop) backdrop.remove();
        }
      }
    }
  });
})();

/* ===================================
   دوگمەی گەڕانەوە بۆ سەرەوە (Back to Top)
   دەرکەوتن تەنها کاتێ بەکارهێنەر سکرۆڵ دەکات و دەگاتە کۆتایی
   =================================== */
(function () {
  'use strict';

  var btn = document.getElementById('back-to-top');
  if (!btn) return;

  var THRESHOLD = 300; // کاتێ زیاتر لە ٣٠٠ پیگسێڵ سکرۆڵ کرا
  var ticking = false;

  function onScroll() {
    var scrolled = window.scrollY > THRESHOLD || (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200);
    if (scrolled) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  onScroll();
})();

/* ===================================
   داخستنی خۆکاری ناڤباڕ لە کاتی کلیک لەسەر بژاردەکان (مۆبایل)
   =================================== */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var navCollapse = document.querySelector('#navigation');
    if (!navCollapse || !navCollapse.classList.contains('show')) return;

    var link = e.target.closest('#navigation a.nav-link, #navigation a.dropdown-item');
    if (link) {
      if (link.classList.contains('dropdown-toggle') || link.classList.contains('dropdown-submenu-toggle')) return;

      if (typeof jQuery !== 'undefined' && jQuery.fn.collapse) {
        jQuery('#navigation').collapse('hide');
      } else {
        navCollapse.classList.remove('show');
        var toggler = document.querySelector('.navbar-toggler');
        if (toggler) toggler.setAttribute('aria-expanded', 'false');
      }
    }
  });
})();

/* ===================================
   ژێر مێنیوی سیاسەتی تایبەتمەندی (Dropdown Submenu)
   =================================== */
(function () {
  'use strict';

  var toggles = document.querySelectorAll('.dropdown-submenu-toggle');
  if (!toggles.length) return;

  function closeSubmenu(submenu) {
    submenu.classList.remove('open');
    var t = submenu.querySelector('.dropdown-submenu-toggle');
    if (t) t.setAttribute('aria-expanded', 'false');
  }

  function closeAllSubmenus(except) {
    document.querySelectorAll('.dropdown-submenu.open').forEach(function (el) {
      if (el !== except) closeSubmenu(el);
    });
  }

  toggles.forEach(function (toggle) {
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var submenu = toggle.closest('.dropdown-submenu');
      if (!submenu) return;
      var willOpen = !submenu.classList.contains('open');
      closeAllSubmenus(submenu);
      submenu.classList.toggle('open', willOpen);
      toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  // کلیک لە دەرەوەی ژێر مێنیو → داخستن
  document.addEventListener('click', function (e) {
    if (e.target.closest('.dropdown-submenu')) return;
    closeAllSubmenus();
  });

  // کاتی داخستنی مێنیوی سەرەکی، ژێر مێنیوش دەبێتەوە
  if (window.jQuery) {
    jQuery('.navbar .dropdown').on('hide.bs.dropdown', function () {
      closeAllSubmenus();
    });
  }
})();

/* ===================================
   تایپ ڕایتەری لەسەرخۆ بۆ کارتی ئاگاداری نرخەکان
   =================================== */
(function () {
  'use strict';
  var noticeCards = document.querySelectorAll('.pricing-notice-glass');
  if (!noticeCards.length) return;

  var kuText = 'بەشداری کردن لە هەر پلانێکدا سەرجەم تایبەتمەندییە پێشکەوتوەکان لەخۆ دەگرێت بۆ ئەو ماوەیەیی تێیدا بەشداریت';
  var enText = 'Subscribing to any plan includes all advanced features for the duration of your subscription';

  // دەقی تەواو وەک توخمێکی نەبینراو (ghost) دەمێنێتەوە تا قەبارەی کارتەکان
  // لە کاتی تایپکردندا نەگۆڕێت و دوگمەکان نەقرتێن و نەشارێنەوە.
  function prepareSpan(span, fullText) {
    if (!span) return null;
    span.textContent = '';
    span.classList.add('notice-text');

    var ghost = document.createElement('span');
    ghost.className = 'notice-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = fullText;

    var typed = document.createElement('span');
    typed.className = 'notice-typed';

    span.appendChild(ghost);
    span.appendChild(typed);
    return typed;
  }

  noticeCards.forEach(function (card) {
    var kuTyped = prepareSpan(card.querySelector('.lang-ku'), kuText);
    var enTyped = prepareSpan(card.querySelector('.lang-en'), enText);

    var kuI = 0;
    var enI = 0;

    function typeKu() {
      if (!kuTyped) return;
      if (kuI <= kuText.length) {
        kuTyped.textContent = kuText.slice(0, kuI);
        kuI++;
        setTimeout(typeKu, 140);
      }
    }

    function typeEn() {
      if (!enTyped) return;
      if (enI <= enText.length) {
        enTyped.textContent = enText.slice(0, enI);
        enI++;
        setTimeout(typeEn, 100);
      }
    }

    typeKu();
    typeEn();
  });
})();

