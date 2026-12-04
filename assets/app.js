(function () {
  'use strict';

  document.addEventListener('dragstart', e => e.preventDefault(), true);
  document.querySelectorAll('img, video').forEach(el => el.setAttribute('draggable', 'false'));

  const ROOT = document.documentElement.dataset.root || '';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtVnd = n => (n ? Number(n).toLocaleString('vi-VN') + 'đ' : 'Liên hệ tư vấn');
  const boDau = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

  /* ===== 1. HEADER & THANH TIẾN TRÌNH CUỘN ===== */
  const header = document.getElementById('dp-header');
  const progress = document.getElementById('dp-progress');
  const onScroll = () => {
    const sy = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', sy > 30);
    if (progress) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, sy / maxS)).toFixed(4)})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== 2. MOBILE DRAWER MENU ===== */
  const drawer = document.getElementById('dp-drawer');
  const openMenuBtn = document.getElementById('dp-open-menu');
  const closeMenuBtn = document.getElementById('dp-close-menu');
  if (drawer && openMenuBtn) {
    const openD = () => {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
    };
    const closeD = () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
    };
    openMenuBtn.addEventListener('click', openD);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeD);
    drawer.addEventListener('click', e => {
      if (e.target === drawer || e.target.closest('a')) closeD();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) closeD();
    });
  }

  /* ===== 3. TÌM KIẾM SẢN PHẨM NHANH TRÊN TOÀN HỆ THỐNG ===== */
  const toggleSearch = document.getElementById('dp-toggle-search');
  const searchBar = document.getElementById('dp-search-bar');
  const searchInput = document.getElementById('dp-search-input');
  const searchSuggest = document.getElementById('dp-search-suggest');
  const searchForm = document.getElementById('dp-search-form');

  const SEARCH_ITEMS = [
    {
      ten: 'Combo 3 Son nước hoa vùng kín Obaria',
      mo: 'Desire · Muse · Grace 10ml · Lưu hương lên đến 48h',
      anh: 'concept-son.jpg',
      slug: 'combo-3-combo-son-nuoc-hoa-vung-kin-obaria',
      tu: 'combo 3 son nuoc hoa vung kin obaria desire muse grace luu huong 48h'
    },
    {
      ten: 'Son nước hoa vùng kín Obaria Desire 10ml',
      mo: '★ Bản Đặc Biệt · SensFeel™ for Her · Lưu hương lên đến 48h',
      anh: 'cat-desire.webp',
      slug: 'son-nuoc-hoa-vung-kin-obaria-desire',
      tu: 'son nuoc hoa desire ban dac biet sensfeel 48h khong con'
    },
    {
      ten: 'Son nước hoa vùng kín Obaria Muse 10ml',
      mo: 'Trong trẻo hằng ngày · YogaBiotics™ · Lưu hương lên đến 48h',
      anh: 'cat-muse.webp',
      slug: 'son-nuoc-hoa-vung-kin-obaria-muse',
      tu: 'son nuoc hoa muse hang ngay trong treo yogabiotics 48h'
    },
    {
      ten: 'Son nước hoa vùng kín Obaria Grace 10ml',
      mo: 'Thanh lịch sang trọng · YogaBiotics™ · Lưu hương lên đến 48h',
      anh: 'cat-grace.webp',
      slug: 'son-nuoc-hoa-vung-kin-obaria-grace',
      tu: 'son nuoc hoa grace sang trong hoa cam nhai 48h'
    },
    {
      ten: 'Kem làm hồng vùng kín Obaria Bloom Premium 50g',
      mo: '★ Bản Đặc Biệt hộp hồng · SensFeel™ & Menthol mát lạnh',
      anh: 'cat-bloom-prem.webp',
      slug: 'kem-duong-hong-vung-kin-obaria-bloom-premium',
      tu: 'kem lam hong vung kin bloom premium hop hong ban dac biet'
    },
    {
      ten: 'Kem làm hồng vùng kín Obaria Bloom 50g',
      mo: 'Hộp xanh dịu ẩm · 4 chốt dưỡng sáng bền bỉ 2–3 tháng',
      anh: 'cat-bloom-single.webp',
      slug: 'kem-duong-hong-vung-kin-obaria-bloom',
      tu: 'kem lam hong vung kin bloom hop xanh'
    },
    {
      ten: 'Miếng dán đau bụng kinh Obaria',
      mo: 'Thiết bị y tế Loại A · Hộp 6 miếng (3 túi zip) · 6 vị thảo dược',
      anh: 'cat-miengdan.webp',
      slug: 'mieng-dan-dau-bung-kinh-thao-duoc-obaria',
      tu: 'mieng dan dau bung kinh obaria thiet bi y te loai a thao duoc'
    },
    {
      ten: 'Kem tẩy lông vùng kín Lô Hội Obaria 50g',
      mo: 'Muối Canxi tinh khiết 99% Bruno Bock (Đức) · Cho Nam & Nữ',
      anh: 'cat-lohoi.webp',
      slug: 'kem-tay-long-lo-hoi',
      tu: 'bo san pham tay long kem tay long vung kin lo hoi muoi canxi nam nu'
    },
    {
      ten: 'Kem tẩy lông Trà Xanh Obaria 50g',
      mo: 'Chiết xuất lá Trà Xanh · Dành riêng vùng nách',
      anh: 'cat-taylong.webp',
      slug: 'kem-tay-long-tra-xanh-obaria',
      tu: 'bo san pham tay long kem tay long tra xanh vung nach'
    },
    {
      ten: 'Kem tẩy lông Cúc La Mã Obaria 50g',
      mo: 'Chiết xuất Cúc La Mã dịu nhẹ · Dành cho da thường',
      anh: 'cat-cuclama.webp',
      slug: 'kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da',
      tu: 'bo san pham tay long kem tay long cuc la ma da thuong'
    }
  ];

  if (toggleSearch && searchBar) {
    toggleSearch.addEventListener('click', () => {
      searchBar.hidden = !searchBar.hidden;
      if (!searchBar.hidden && searchInput) setTimeout(() => searchInput.focus(), 50);
    });
  }
  const toggleSearchMb = document.getElementById('dp-mb-search-btn');
  if (toggleSearchMb && searchBar) {
    toggleSearchMb.addEventListener('click', () => {
      searchBar.hidden = !searchBar.hidden;
      if (!searchBar.hidden && searchInput) setTimeout(() => searchInput.focus(), 50);
    });
  }

  if (searchForm && searchInput && searchSuggest) {
    const renderSearch = () => {
      const q = boDau(searchInput.value);
      const list = q ? SEARCH_ITEMS.filter(x => boDau(x.ten + ' ' + x.mo + ' ' + x.tu).includes(q)) : SEARCH_ITEMS.slice(0, 4);
      searchSuggest.innerHTML = list.length
        ? list.slice(0, 6).map(x => `<a href="${ROOT}san-pham/${x.slug}/index.html"><img src="${ROOT}anh/${x.anh}" alt=""><div><b>${x.ten}</b><small>${x.mo}</small></div></a>`).join('')
        : `<div style="padding:12px 16px;font-size:13.5px;color:#565E66">Không tìm thấy sản phẩm khớp "${searchInput.value}". <a href="${ROOT}san-pham/index.html" style="display:inline;color:var(--do);font-weight:700">Xem toàn bộ danh mục →</a></div>`;
      searchSuggest.hidden = false;
    };
    searchInput.addEventListener('focus', renderSearch);
    searchInput.addEventListener('input', renderSearch);
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      const first = searchSuggest.querySelector('a[href]');
      if (first && boDau(searchInput.value)) window.location.href = first.getAttribute('href');
      else renderSearch();
    });
    document.addEventListener('click', e => {
      if (!searchForm.contains(e.target) && e.target !== toggleSearch && e.target !== toggleSearchMb) {
        searchSuggest.hidden = true;
      }
    });
  }

  /* ===== 4. TOAST & NGÔN NGỮ VN/EN ===== */
  let toastEl = document.getElementById('dp-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'dp-toast';
    toastEl.className = 'dp-toast';
    document.body.appendChild(toastEl);
  }
  let toastTimer = null;
  const showToast = (msgHtml) => {
    toastEl.innerHTML = msgHtml;
    toastEl.classList.add('hien-ra');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('hien-ra'), 3000);
  };

  document.querySelectorAll('.dp-flag').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dp-flag').forEach(x => x.classList.toggle('dang', x === btn));
      if (btn.dataset.lang === 'en') {
        showToast('<span>Phiên bản tiếng Anh (EN) đang được Công ty TNHH Dược Mỹ Phẩm UMIBIO hoàn thiện.</span>');
      }
    });
  });

  /* ===== 5. HERO BANNER SLIDER RỘNG TOÀN MÀN HÌNH ===== */
  const hero = document.getElementById('dp-hero');
  if (hero) {
    const slides = [...hero.querySelectorAll('.dp-slide')];
    const dots = [...hero.querySelectorAll('.dp-hero-dot')];
    const prev = document.getElementById('dp-hero-prev');
    const next = document.getElementById('dp-hero-next');
    let cur = 0, timer = null, paused = false;

    const showSlide = idx => {
      cur = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const on = i === cur;
        s.classList.toggle('dang', on);
        s.setAttribute('aria-hidden', String(!on));
      });
      dots.forEach((d, i) => {
        const on = i === cur;
        d.classList.toggle('dang', on);
        d.setAttribute('aria-selected', String(on));
      });
      clearInterval(timer);
      if (!reduced && !paused) timer = setInterval(() => showSlide(cur + 1), 6500);
    };

    dots.forEach((d, i) => d.addEventListener('click', () => showSlide(i)));
    if (prev) prev.addEventListener('click', () => showSlide(cur - 1));
    if (next) next.addEventListener('click', () => showSlide(cur + 1));
    hero.addEventListener('mouseenter', () => { paused = true; clearInterval(timer); });
    hero.addEventListener('mouseleave', () => {
      paused = false;
      if (!reduced) { clearInterval(timer); timer = setInterval(() => showSlide(cur + 1), 6500); }
    });

    let tx = 0;
    hero.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 42) showSlide(dx < 0 ? cur + 1 : cur - 1);
    }, { passive: true });

    if (!reduced) timer = setInterval(() => showSlide(cur + 1), 6500);
  }

  /* ===== 6. SẢN PHẨM NỔI BẬT: CHUYỂN ĐỔI BANNER + THANH 4 DÒNG + LƯỚI SKU ===== */
  const prodSec = document.getElementById('san-pham-noi-bat');
  if (prodSec) {
    const panels = [...prodSec.querySelectorAll('.dp-pb-panel')];
    const lineTabs = [...prodSec.querySelectorAll('.dp-line-tab')];
    const filterPills = [...prodSec.querySelectorAll('.dp-filter-pill')];
    const cards = [...prodSec.querySelectorAll('#dp-home-prod-grid .dp-card')];
    const gridTitle = document.getElementById('dp-grid-title');

    const LINE_TITLES = {
      'son': 'Sản phẩm thuộc dòng Son nước hoa vùng kín Obaria (4 SKU)',
      'bloom': 'Sản phẩm thuộc dòng Kem làm hồng vùng kín Obaria Bloom (2 SKU)',
      'mieng-dan': 'Sản phẩm thuộc dòng Miếng dán đau bụng kinh Obaria (1 SKU)',
      'tay-long': 'Sản phẩm thuộc dòng Bộ sản phẩm tẩy lông Obaria (3 SKU)',
      'all': 'Tất cả sản phẩm chính hãng Obaria (10 SKU)'
    };

    const setLine = (line, filterKey) => {
      if (line && line !== 'all') {
        panels.forEach(p => p.classList.toggle('dang', p.dataset.line === line));
        lineTabs.forEach(t => {
          const on = t.dataset.line === line;
          t.classList.toggle('dang', on);
          t.setAttribute('aria-selected', String(on));
        });
      }
      const fk = filterKey || line || 'son';
      filterPills.forEach(p => p.classList.toggle('dang', p.dataset.filter === fk));
      cards.forEach(c => c.classList.toggle('an', fk !== 'all' && c.dataset.nhom !== fk));
      if (gridTitle) gridTitle.textContent = LINE_TITLES[fk] || LINE_TITLES.all;
    };

    lineTabs.forEach(t => t.addEventListener('click', () => setLine(t.dataset.line, t.dataset.line)));
    filterPills.forEach(p => p.addEventListener('click', () => {
      const f = p.dataset.filter;
      setLine(f === 'all' ? null : f, f);
    }));
  }

  /* ===== 7. PHÓNG SỰ VTV9 PHÁT VIDEO TRỰC TIẾP ===== */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-vtv-play]');
    if (!btn) return;
    const player = document.getElementById('dp-vtv-player');
    if (!player) return;
    const src = btn.dataset.vtvPlay;
    player.innerHTML = `<video src="${src}" poster="${ROOT}anh/chung-nhan/vtv-goc-nhin.webp" controls autoplay playsinline style="width:100%;height:100%;object-fit:cover;background:#000"></video>`;
  });

  /* ===== 8. LIGHTBOX PHÓNG TO CHỨNG NHẬN & ẢNH SẢN PHẨM ===== */
  const lb = document.getElementById('dp-lb');
  const lbImg = document.getElementById('dp-lb-img');
  const lbCap = document.getElementById('dp-lb-cap');
  const lbClose = document.getElementById('dp-lb-close');
  if (lb && lbImg) {
    const closeLb = () => {
      lb.classList.remove('mo');
      lb.setAttribute('aria-hidden', 'true');
    };
    document.addEventListener('click', e => {
      const trg = e.target.closest('[data-zoom]');
      if (!trg) return;
      lbImg.src = trg.dataset.zoom;
      lbImg.alt = trg.dataset.caption || 'Hồ sơ Obaria';
      if (lbCap) lbCap.textContent = trg.dataset.caption || '';
      lb.classList.add('mo');
      lb.setAttribute('aria-hidden', 'false');
    });
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && lb.classList.contains('mo')) closeLb();
    });
  }

  /* ===== 9. TÌM KIẾM ĐIỂM BÁN CHUẨN DƯỢC TÍN PHONG ===== */
  const locForm = document.getElementById('dp-loc-form');
  if (locForm) {
    const selCity = document.getElementById('dp-loc-city');
    const selChan = document.getElementById('dp-loc-channel');
    const resBox = document.getElementById('dp-loc-results');

    const LOC_DATA = [
      {
        city: 'hanoi',
        channel: 'umibio',
        title: 'Trụ sở chính — Công ty TNHH Dược Mỹ Phẩm UMIBIO',
        desc: 'Biệt thự 8 Lô 1 Khu nhà ở Nam Thắng, Phường Đại Mỗ, Thành phố Hà Nội · Hotline: 0886.086.515'
      },
      {
        city: 'all',
        channel: 'pharmacy',
        title: 'Hệ thống Chuỗi Nhà thuốc Central Pharmacy',
        desc: 'Obaria chính thức phân phối tại hệ thống chuỗi nhà thuốc Central Pharmacy (được Báo Thanh Niên đưa tin).'
      },
      {
        city: 'all',
        channel: 'online',
        title: 'Website obaria.com & Kênh trực tuyến chính hãng (Freeship toàn quốc)',
        desc: 'Đặt hàng tại obaria.com, Hotline 0886.086.515, Shopee Mall / TikTok Shop Obaria Việt Nam — Giao nhanh 2–4 ngày, đóng gói che tên sản phẩm.'
      },
      {
        city: 'hcm',
        channel: 'online',
        title: 'Khu vực TP. Hồ Chí Minh & Các tỉnh phía Nam',
        desc: 'Hỗ trợ giao hàng chính hãng COD kiểm hàng và tư vấn kín đáo qua Messenger m.me/obariavietnam hoặc Zalo 0886.086.515.'
      },
      {
        city: 'danang',
        channel: 'online',
        title: 'Khu vực Đà Nẵng & Miền Trung',
        desc: 'Freeship toàn bộ đơn hàng trực tiếp từ kho tổng Công ty TNHH Dược Mỹ Phẩm UMIBIO, kiểm hàng trước thanh toán.'
      }
    ];

    const renderLoc = (showAll) => {
      const city = selCity ? selCity.value : 'all';
      const chan = selChan ? selChan.value : 'all';
      const filtered = LOC_DATA.filter(item => {
        const matchCity = city === 'all' || item.city === 'all' || item.city === city;
        const matchChan = chan === 'all' || item.channel === chan;
        return matchCity && matchChan;
      });
      const isDefault = city === 'all' && chan === 'all' && !showAll;
      const list = isDefault ? LOC_DATA.slice(0, 2) : (filtered.length ? filtered : LOC_DATA.slice(0, 3));
      if (resBox) {
        resBox.innerHTML = list.map(item => `<div class="dp-loc-res-card"><b>${item.title}</b><p>${item.desc}</p></div>`).join('')
          + (isDefault ? `<div style="text-align:center;margin-top:4px"><a href="${ROOT}diem-ban/index.html" style="font-size:13px;font-weight:700;color:var(--xanh)">Xem toàn bộ hệ thống phân phối chính hãng →</a></div>` : '');
      }
    };

    locForm.addEventListener('submit', e => {
      e.preventDefault();
      renderLoc(true);
    });
    if (selCity) selCity.addEventListener('change', () => renderLoc(true));
    if (selChan) selChan.addEventListener('change', () => renderLoc(true));
    renderLoc(false);
  }

  /* ===== 10. GIỎ HÀNG, PDP THƯ VIỆN ẢNH, GÓI COMBO, THANH TOÁN ===== */
  const CART_KEY = 'obaria_duoc_pham_cart_v1';
  const readCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  };
  const updateCartBadge = () => {
    const sum = readCart().reduce((acc, x) => acc + (x.sl || 1), 0);
    document.querySelectorAll('.dp-cart-btn b').forEach(b => { b.textContent = sum; });
  };
  const saveCart = g => {
    localStorage.setItem(CART_KEY, JSON.stringify(g));
    updateCartBadge();
  };
  updateCartBadge();

  window.obariaAddCart = (item, goCheckout) => {
    const g = readCart();
    const found = g.find(x => x.slug === item.slug);
    if (found) {
      found.sl += (item.sl || 1);
      if (item.gia) found.gia = +item.gia;
    } else {
      g.push({
        slug: item.slug,
        ten: item.ten,
        qc: item.qc || '',
        anh: item.anh || '',
        gia: +item.gia || 0,
        sl: item.sl || 1
      });
    }
    saveCart(g);
    if (goCheckout) window.location.href = ROOT + 'thanh-toan/index.html';
    else showToast(`<span>Đã thêm <b>${item.ten}</b> vào giỏ</span><a href="${ROOT}gio-hang/index.html">Xem giỏ hàng →</a>`);
  };

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    e.preventDefault();
    const slEl = document.getElementById('dp-sl-sp');
    const sl = slEl ? Math.max(1, +slEl.textContent || 1) : 1;
    window.obariaAddCart({
      slug: btn.dataset.slug,
      ten: btn.dataset.ten,
      qc: btn.dataset.qc || '',
      anh: btn.dataset.anh || '',
      gia: +btn.dataset.gia || 0,
      sl
    }, btn.dataset.buy === '1');
  });

  /* Chọn số lượng & Đổi ảnh chính trên Trang chi tiết sản phẩm */
  const slSp = document.getElementById('dp-sl-sp');
  if (slSp) {
    document.querySelectorAll('[data-sl]').forEach(btn => {
      btn.addEventListener('click', () => {
        slSp.textContent = String(Math.max(1, (+slSp.textContent || 1) + (+btn.dataset.sl)));
      });
    });
  }

  const mainImg = document.getElementById('dp-pdp-main');
  const mainCap = document.getElementById('dp-pdp-cap');
  if (mainImg) {
    document.querySelectorAll('.dp-pdp-thumbs button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dp-pdp-thumbs button').forEach(x => x.classList.remove('dang'));
        btn.classList.add('dang');
        mainImg.src = btn.dataset.src;
        mainImg.classList.toggle('contain', btn.dataset.vua === '1');
        if (mainCap && btn.dataset.cap) mainCap.textContent = btn.dataset.cap;
        if (btn.dataset.cap) { mainImg.alt = btn.dataset.cap; mainImg.title = btn.dataset.cap; }
      });
    });
  }

  /* Chọn gói sản phẩm trên PDP */
  const goiBtns = [...document.querySelectorAll('.dp-goi-item')];
  if (goiBtns.length) {
    const giaEl = document.getElementById('dp-pdp-price');
    const gocEl = document.getElementById('dp-pdp-old');
    const saveEl = document.getElementById('dp-pdp-save');
    const buyBtn = document.getElementById('dp-btn-buy');
    const addBtn = document.getElementById('dp-btn-cart');
    goiBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        goiBtns.forEach(x => x.classList.toggle('dang', x === btn));
        const g = +btn.dataset.goiGia || 0;
        const goc = +btn.dataset.goiGoc || 0;
        if (giaEl) giaEl.textContent = fmtVnd(g);
        if (gocEl) { gocEl.textContent = fmtVnd(goc); gocEl.style.display = goc > g ? '' : 'none'; }
        if (saveEl) {
          const tk = goc - g;
          saveEl.textContent = tk > 0 ? `Tiết kiệm ${fmtVnd(tk)} · Freeship` : 'Freeship toàn quốc';
        }
        [buyBtn, addBtn].forEach(el => {
          if (!el) return;
          el.dataset.slug = btn.dataset.goiSlug;
          el.dataset.ten = btn.dataset.goiTen;
          el.dataset.qc = btn.dataset.goiQc;
          el.dataset.gia = String(g);
        });
      });
    });
  }

  /* Trang Giỏ hàng */
  const cartList = document.getElementById('dp-cart-list');
  if (cartList) {
    const sumCount = document.getElementById('dp-cart-count');
    const sumTotal = document.getElementById('dp-cart-total');
    const renderCart = () => {
      const g = readCart();
      const count = g.reduce((s, x) => s + (x.sl || 1), 0);
      const total = g.reduce((s, x) => s + (+x.gia || 0) * (x.sl || 1), 0);
      if (sumCount) sumCount.textContent = String(count);
      if (sumTotal) sumTotal.textContent = total ? fmtVnd(total) : (count ? 'Liên hệ báo giá' : '0đ');
      if (!g.length) {
        cartList.innerHTML = `<div class="dp-info-card"><h3>Giỏ hàng đang trống</h3><p>Quý khách hãy chọn sản phẩm Obaria chính hãng để trải nghiệm dịch vụ Freeship và đóng gói che tên kín đáo.</p><div style="margin-top:14px"><a class="dp-btn dp-btn-primary dp-btn-sm" href="${ROOT}san-pham/index.html">Xem danh mục sản phẩm</a></div></div>`;
        return;
      }
      cartList.innerHTML = g.map((x, i) => `
        <div class="dp-cart-row">
          <img src="${ROOT}anh/${x.anh}" alt="${x.ten}">
          <div>
            <b style="font-size:15px;color:var(--chu)">${x.ten}</b>
            <div style="font-size:13px;color:var(--chu-phu);margin:3px 0">${x.qc}</div>
            <div style="font-size:14.5px;font-weight:700;color:var(--do)">${x.gia ? fmtVnd(x.gia) : 'Liên hệ báo giá ưu đãi'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="dp-qty"><button type="button" data-gi="${i}" data-d="-1">−</button><span>${x.sl}</span><button type="button" data-gi="${i}" data-d="1">+</button></div>
            <button type="button" data-del="${i}" style="font-size:12.5px;color:var(--chu-phu);text-decoration:underline">Xóa</button>
          </div>
        </div>
      `).join('');
    };
    cartList.addEventListener('click', e => {
      const g = readCart();
      if (e.target.dataset.gi !== undefined) {
        const idx = +e.target.dataset.gi;
        g[idx].sl = Math.max(1, g[idx].sl + (+e.target.dataset.d));
        saveCart(g);
        renderCart();
      } else if (e.target.dataset.del !== undefined) {
        g.splice(+e.target.dataset.del, 1);
        saveCart(g);
        renderCart();
      }
    });
    renderCart();
  }

  /* Trang Thanh toán & Cảm ơn */
  const checkoutForm = document.getElementById('dp-checkout-form');
  if (checkoutForm) {
    const sumBox = document.getElementById('dp-checkout-items');
    const sumPay = document.getElementById('dp-checkout-total');
    const g = readCart();
    const total = g.reduce((s, x) => s + (+x.gia || 0) * (x.sl || 1), 0);
    if (sumPay) sumPay.textContent = total ? fmtVnd(total) : 'Xác nhận qua Hotline 0886.086.515';
    if (sumBox) {
      sumBox.innerHTML = g.length
        ? g.map(x => `<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--vien);font-size:13.5px"><span>${x.ten} × <b>${x.sl}</b></span><b style="color:var(--do);white-space:nowrap">${x.gia ? fmtVnd(x.gia * (x.sl || 1)) : 'Liên hệ'}</b></div>`).join('')
        : `<p style="font-size:13.5px;color:var(--chu-phu)">Giỏ hàng chưa có sản phẩm. <a href="${ROOT}san-pham/index.html" style="color:var(--do);font-weight:700">Chọn sản phẩm →</a></p>`;
    }
    checkoutForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(checkoutForm);
      localStorage.setItem('obaria_duoc_pham_order_v1', JSON.stringify({
        ma: 'OBR-' + Math.floor(100000 + Math.random() * 900000),
        ten: fd.get('ten'),
        sdt: fd.get('sdt'),
        diachi: fd.get('diachi'),
        kindao: fd.get('kindao') === 'on',
        ghichu: fd.get('ghichu') || '',
        items: readCart(),
        time: new Date().toLocaleString('vi-VN')
      }));
      saveCart([]);
      window.location.href = ROOT + 'cam-on/index.html';
    });
  }

  const thankDetail = document.getElementById('dp-thank-detail');
  if (thankDetail) {
    try {
      const ord = JSON.parse(localStorage.getItem('obaria_duoc_pham_order_v1') || 'null');
      if (ord) {
        const codeEl = document.getElementById('dp-order-code');
        if (codeEl) codeEl.textContent = ord.ma;
        thankDetail.innerHTML = `
          <p><b>Người nhận:</b> ${ord.ten} · ${ord.sdt}</p>
          <p><b>Địa chỉ giao hàng:</b> ${ord.diachi}</p>
          <p><b>Hình thức đóng gói:</b> ${ord.kindao ? 'Đóng gói kín đáo, che tên sản phẩm bên ngoài' : 'Tiêu chuẩn Obaria'}</p>
          ${ord.items && ord.items.length ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--vien);text-align:left">${ord.items.map(x => `<div>• ${x.ten} × ${x.sl}</div>`).join('')}</div>` : ''}
        `;
      }
    } catch {}
  }

  /* ===== 11. THANH TRƯỢT LOGO BÁO CHÍ CHUẨN DUOCTINPHONG.COM ===== */
  const pressTrack = document.getElementById('dp-press-track');
  if (pressTrack) {
    const slides = [...pressTrack.querySelectorAll('.dp-press-slide')];
    const prevBtn = document.getElementById('dp-press-prev');
    const nextBtn = document.getElementById('dp-press-next');
    const dotsWrap = document.getElementById('dp-press-dots');
    let pIdx = 0, pTimer = null;

    const perView = () => (window.innerWidth <= 991 ? 2 : 4);
    const maxStep = () => Math.max(0, slides.length - perView());

    const buildDots = () => {
      if (!dotsWrap) return;
      const steps = maxStep() + 1;
      dotsWrap.innerHTML = Array.from({ length: steps }, (_, i) =>
        `<button type="button" class="dp-press-dot${i === pIdx ? ' dang' : ''}" data-pi="${i}" aria-label="Nhóm báo chí ${i + 1}"></button>`
      ).join('');
      dotsWrap.querySelectorAll('.dp-press-dot').forEach(d => {
        d.addEventListener('click', () => goPress(+d.dataset.pi));
      });
    };

    const goPress = idx => {
      const mx = maxStep();
      pIdx = idx > mx ? 0 : (idx < 0 ? mx : idx);
      const stepPct = 100 / perView();
      pressTrack.style.transform = `translateX(-${(pIdx * stepPct).toFixed(4)}%)`;
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.dp-press-dot').forEach((d, i) => d.classList.toggle('dang', i === pIdx));
      }
    };

    const restartAuto = () => {
      clearInterval(pTimer);
      if (!reduced) pTimer = setInterval(() => goPress(pIdx + 1), 4200);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { goPress(pIdx - 1); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goPress(pIdx + 1); restartAuto(); });
    window.addEventListener('resize', () => {
      if (pIdx > maxStep()) pIdx = maxStep();
      buildDots();
      goPress(pIdx);
    });

    buildDots();
    goPress(0);
    restartAuto();
  }

  /* ===== 12. NÚT LÊN ĐẦU TRANG CẠNH PHẢI ===== */
  const backTop = document.getElementById('dp-back-top');
  if (backTop) {
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
})();
