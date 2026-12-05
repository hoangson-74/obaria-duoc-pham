(function () {
  'use strict';

  document.addEventListener('dragstart', e => e.preventDefault(), true);
  document.querySelectorAll('img, video').forEach(el => el.setAttribute('draggable', 'false'));

  const ROOT = document.documentElement.dataset.root || '';
  const fmtVnd = n => (n ? Number(n).toLocaleString('vi-VN') + 'đ' : 'Liên hệ tư vấn');
  const boDau = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

  /* ===== 1. HEADER, THANH TIẾN TRÌNH & STICKY PDP BAR ===== */
  const header = document.getElementById('vg-header');
  const progress = document.getElementById('vg-progress');
  const pdpSticky = document.getElementById('vg-pdp-sticky');
  const onScroll = () => {
    const sy = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', sy > 36);
    if (pdpSticky) {
      const show = sy > 520;
      pdpSticky.classList.toggle('show', show);
      if (header) header.style.opacity = show ? '0' : '1';
      if (header) header.style.pointerEvents = show ? 'none' : '';
    }
    if (progress) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, sy / maxS)).toFixed(4)})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== 2. FULLSCREEN MENU OVERLAY (CHUẨN THEVIGOCORP.COM) ===== */
  const menuOverlay = document.getElementById('vg-menu-overlay');
  const openMenuBtn = document.getElementById('vg-open-menu');
  const closeMenuBtn = document.getElementById('vg-close-menu');
  if (menuOverlay && openMenuBtn) {
    const openM = () => {
      menuOverlay.classList.add('open');
      menuOverlay.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
    };
    const closeM = () => {
      menuOverlay.classList.remove('open');
      menuOverlay.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
    };
    openMenuBtn.addEventListener('click', openM);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeM);
    menuOverlay.addEventListener('click', e => {
      if (e.target.closest('a')) closeM();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('open')) closeM();
    });
  }

  /* ===== 3. TÌM KIẾM NHANH TOÀN HỆ THỐNG ===== */
  const SEARCH_ITEMS = [
    { ten: 'Combo 3 Son nước hoa vùng kín Obaria', mo: 'Desire · Muse · Grace 10ml · Lưu hương lên đến 48h', anh: 'cat-desire.webp', slug: 'combo-3-combo-son-nuoc-hoa-vung-kin-obaria', tu: 'combo 3 son nuoc hoa vung kin obaria desire muse grace 48h' },
    { ten: 'Son nước hoa vùng kín Obaria Desire 10ml', mo: '★ Bản Đặc Biệt · SensFeel™ for Her · Lưu hương lên đến 48h', anh: 'cat-desire.webp', slug: 'son-nuoc-hoa-vung-kin-obaria-desire', tu: 'son nuoc hoa desire ban dac biet sensfeel 48h khong con' },
    { ten: 'Son nước hoa vùng kín Obaria Muse 10ml', mo: 'Trong trẻo hằng ngày · YogaBiotics™ · Lưu hương lên đến 48h', anh: 'cat-muse.webp', slug: 'son-nuoc-hoa-vung-kin-obaria-muse', tu: 'son nuoc hoa muse hang ngay trong treo yogabiotics 48h' },
    { ten: 'Son nước hoa vùng kín Obaria Grace 10ml', mo: 'Thanh lịch sang trọng · YogaBiotics™ · Lưu hương lên đến 48h', anh: 'cat-grace.webp', slug: 'son-nuoc-hoa-vung-kin-obaria-grace', tu: 'son nuoc hoa grace sang trong hoa cam nhai 48h' },
    { ten: 'Kem làm hồng vùng kín Obaria Bloom Premium 50g', mo: '★ Bản Đặc Biệt hộp hồng · SensFeel™ & Menthol mát lạnh', anh: 'cat-bloom-prem.webp', slug: 'kem-duong-hong-vung-kin-obaria-bloom-premium', tu: 'kem lam hong vung kin bloom premium hop hong ban dac biet' },
    { ten: 'Kem làm hồng vùng kín Obaria Bloom 50g', mo: 'Hộp xanh dịu ẩm · 4 chốt dưỡng sáng bền bỉ 2–3 tháng', anh: 'cat-bloom-single.webp', slug: 'kem-duong-hong-vung-kin-obaria-bloom', tu: 'kem lam hong vung kin bloom hop xanh' },
    { ten: 'Miếng dán đau bụng kinh Obaria', mo: 'Thiết bị y tế Loại A · Hộp 6 miếng (3 túi zip) · 6 vị thảo dược', anh: 'cat-miengdan.webp', slug: 'mieng-dan-dau-bung-kinh-thao-duoc-obaria', tu: 'mieng dan dau bung kinh obaria thiet bi y te loai a thao duoc' },
    { ten: 'Kem tẩy lông vùng kín Lô Hội Obaria 50g', mo: 'Muối Canxi tinh khiết 99% Bruno Bock (Đức) · Cho Nam & Nữ', anh: 'cat-lohoi.webp', slug: 'kem-tay-long-lo-hoi', tu: 'bo san pham tay long kem tay long vung kin lo hoi muoi canxi nam nu' },
    { ten: 'Kem tẩy lông Trà Xanh Obaria 50g', mo: 'Chiết xuất lá Trà Xanh · Dành riêng vùng nách', anh: 'cat-taylong.webp', slug: 'kem-tay-long-tra-xanh-obaria', tu: 'bo san pham tay long kem tay long tra xanh vung nach' },
    { ten: 'Kem tẩy lông Cúc La Mã Obaria 50g', mo: 'Chiết xuất Cúc La Mã dịu nhẹ · Dành cho da thường', anh: 'cat-cuclama.webp', slug: 'kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da', tu: 'bo san pham tay long kem tay long cuc la ma da thuong' }
  ];

  const searchModal = document.getElementById('vg-search-modal');
  const openSearch = document.getElementById('vg-open-search');
  const closeSearch = document.getElementById('vg-close-search');
  const searchInput = document.getElementById('vg-search-input');
  const searchResults = document.getElementById('vg-search-results');

  if (searchModal && openSearch) {
    const renderModalSearch = () => {
      const q = boDau(searchInput ? searchInput.value : '');
      const list = q ? SEARCH_ITEMS.filter(x => boDau(x.ten + ' ' + x.mo + ' ' + x.tu).includes(q)) : SEARCH_ITEMS.slice(0, 5);
      if (searchResults) {
        searchResults.innerHTML = list.length
          ? list.slice(0, 6).map(x => `<a class="vg-search-item" href="${ROOT}san-pham/${x.slug}/index.html"><img src="${ROOT}anh/${x.anh}" alt=""><div><b>${x.ten}</b><small>${x.mo}</small></div></a>`).join('')
          : `<div class="vg-search-item"><span>Không tìm thấy sản phẩm khớp "${searchInput.value}". <a href="${ROOT}san-pham/index.html" style="color:var(--accent-bright);font-weight:700">Xem toàn bộ danh mục →</a></span></div>`;
      }
    };
    const openS = () => {
      searchModal.classList.add('open');
      searchModal.setAttribute('aria-hidden', 'false');
      renderModalSearch();
      if (searchInput) setTimeout(() => searchInput.focus(), 60);
    };
    const closeS = () => {
      searchModal.classList.remove('open');
      searchModal.setAttribute('aria-hidden', 'true');
    };
    openSearch.addEventListener('click', openS);
    if (closeSearch) closeSearch.addEventListener('click', closeS);
    if (searchInput) searchInput.addEventListener('input', renderModalSearch);
    searchModal.addEventListener('click', e => { if (e.target === searchModal) closeS(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && searchModal.classList.contains('open')) closeS(); });
  }

  /* Lọc trực tiếp trên trang /san-pham/ */
  const catInput = document.getElementById('vg-cat-search-input');
  const catGrid = document.getElementById('vg-catalog-grid');
  if (catGrid) {
    const cards = [...catGrid.querySelectorAll('.vg-prod-card')];
    const pills = [...document.querySelectorAll('.vg-line-pill[data-filter]')];
    let curGroup = 'all';
    const applyFilter = () => {
      const q = boDau(catInput ? catInput.value : '');
      cards.forEach(c => {
        const matchG = curGroup === 'all' || c.dataset.nhom === curGroup;
        const matchQ = !q || boDau(c.textContent).includes(q);
        c.classList.toggle('an', !(matchG && matchQ));
      });
    };
    pills.forEach(p => {
      p.addEventListener('click', () => {
        curGroup = p.dataset.filter;
        pills.forEach(x => x.classList.toggle('chon', x === p));
        applyFilter();
      });
    });
    if (catInput) catInput.addEventListener('input', applyFilter);
  }

  /* ===== 4. SPOTLIGHT 4 DÒNG TRÊN TRANG CHỦ ===== */
  const spotTabs = [...document.querySelectorAll('.vg-spot-tab')];
  const spotPanels = [...document.querySelectorAll('.vg-spot-panel')];
  if (spotTabs.length) {
    spotTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.spot;
        spotTabs.forEach(x => {
          const on = x === btn;
          x.classList.toggle('dang', on);
          x.setAttribute('aria-selected', String(on));
        });
        spotPanels.forEach(p => p.classList.toggle('dang', p.dataset.spot === key));
      });
    });
  }

  /* ===== 5. PHÁT VIDEO VTV9 & LIGHTBOX PHÓNG TO ===== */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-vtv-play]');
    if (!btn) return;
    const box = document.getElementById('vg-vtv-box');
    if (!box) return;
    const src = btn.dataset.vtvPlay;
    box.innerHTML = `<video src="${src}" poster="${ROOT}anh/chung-nhan/vtv-goc-nhin.webp" controls autoplay playsinline style="width:100%;height:100%;object-fit:cover;background:#000"></video>`;
  });

  const lb = document.getElementById('vg-lb');
  const lbImg = document.getElementById('vg-lb-img');
  const lbCap = document.getElementById('vg-lb-cap');
  const lbClose = document.getElementById('vg-lb-close');
  if (lb && lbImg) {
    const closeLb = () => {
      lb.classList.remove('mo');
      lb.setAttribute('aria-hidden', 'true');
    };
    document.addEventListener('click', e => {
      const trg = e.target.closest('[data-zoom]');
      if (!trg) return;
      lbImg.src = trg.dataset.zoom;
      lbImg.alt = trg.dataset.caption || 'Obaria';
      if (lbCap) lbCap.textContent = trg.dataset.caption || '';
      lb.classList.add('mo');
      lb.setAttribute('aria-hidden', 'false');
    });
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('mo')) closeLb(); });
  }

  /* ===== 6. THƯ VIỆN ẢNH PDP + CHỌN GÓI + GIỎ HÀNG ===== */
  const mainImg = document.getElementById('vg-pdp-main');
  const thumbs = [...document.querySelectorAll('.vg-pdp-thumbs button')];
  if (mainImg && thumbs.length) {
    let idx = 0;
    const setImg = i => {
      idx = (i + thumbs.length) % thumbs.length;
      const btn = thumbs[idx];
      thumbs.forEach((x, k) => x.classList.toggle('dang', k === idx));
      mainImg.src = btn.dataset.src;
      mainImg.classList.toggle('contain', btn.dataset.vua === '1');
      if (btn.dataset.cap) mainImg.alt = btn.dataset.cap;
      const frame = mainImg.closest('[data-zoom]');
      if (frame) {
        frame.dataset.zoom = btn.dataset.src;
        frame.dataset.caption = btn.dataset.cap || '';
      }
    };
    thumbs.forEach((b, i) => b.addEventListener('click', () => setImg(i)));
    const prevBtn = document.getElementById('vg-pdp-prev');
    const nextBtn = document.getElementById('vg-pdp-next');
    if (prevBtn) prevBtn.addEventListener('click', () => setImg(idx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => setImg(idx + 1));
  }

  const slSp = document.getElementById('vg-sl-sp');
  if (slSp) {
    document.querySelectorAll('[data-sl]').forEach(btn => {
      btn.addEventListener('click', () => {
        slSp.textContent = String(Math.max(1, (+slSp.textContent || 1) + (+btn.dataset.sl)));
      });
    });
  }

  const goiBtns = [...document.querySelectorAll('.vg-goi-item')];
  if (goiBtns.length) {
    const giaEl = document.getElementById('vg-pdp-price');
    const gocEl = document.getElementById('vg-pdp-old');
    const saveEl = document.getElementById('vg-pdp-save');
    const buyBtns = document.querySelectorAll('[data-sync-goi]');
    goiBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        goiBtns.forEach(x => x.classList.toggle('dang', x === btn));
        const g = +btn.dataset.goiGia || 0;
        const goc = +btn.dataset.goiGoc || 0;
        if (giaEl) giaEl.textContent = fmtVnd(g);
        if (gocEl) { gocEl.textContent = fmtVnd(goc); gocEl.style.display = goc > g ? '' : 'none'; }
        if (saveEl) {
          const tk = goc - g;
          saveEl.textContent = tk > 0 ? `Tiết kiệm ${fmtVnd(tk)} · Miễn phí giao hàng` : 'Miễn phí giao hàng toàn quốc';
        }
        buyBtns.forEach(el => {
          el.dataset.slug = btn.dataset.goiSlug;
          el.dataset.ten = btn.dataset.goiTen;
          el.dataset.qc = btn.dataset.goiQc;
          el.dataset.gia = String(g);
        });
      });
    });
  }

  /* Toast & Giỏ hàng */
  let toastEl = document.getElementById('vg-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'vg-toast';
    toastEl.className = 'vg-toast';
    document.body.appendChild(toastEl);
  }
  let toastTimer = null;
  const showToast = htmlStr => {
    toastEl.innerHTML = htmlStr;
    toastEl.classList.add('hien-ra');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('hien-ra'), 3000);
  };

  const CART_KEY = 'obaria_duoc_pham_cart_v2';
  const readCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  };
  const updateCartBadge = () => {
    const sum = readCart().reduce((a, x) => a + (x.sl || 1), 0);
    document.querySelectorAll('.vg-cart-btn b').forEach(b => { b.textContent = sum; });
  };
  const saveCart = g => {
    localStorage.setItem(CART_KEY, JSON.stringify(g));
    updateCartBadge();
  };
  updateCartBadge();

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    e.preventDefault();
    const sl = slSp ? Math.max(1, +slSp.textContent || 1) : 1;
    const g = readCart();
    const found = g.find(x => x.slug === btn.dataset.slug);
    if (found) {
      found.sl += sl;
      if (+btn.dataset.gia) found.gia = +btn.dataset.gia;
    } else {
      g.push({
        slug: btn.dataset.slug,
        ten: btn.dataset.ten,
        qc: btn.dataset.qc || '',
        anh: btn.dataset.anh || '',
        gia: +btn.dataset.gia || 0,
        sl
      });
    }
    saveCart(g);
    if (btn.dataset.buy === '1') window.location.href = ROOT + 'thanh-toan/index.html';
    else showToast(`<span>Đã thêm <b>${btn.dataset.ten}</b> vào giỏ</span><a href="${ROOT}gio-hang/index.html">Xem giỏ →</a>`);
  });

  /* Trang Giỏ hàng */
  const cartList = document.getElementById('vg-cart-list');
  if (cartList) {
    const sumCount = document.getElementById('vg-cart-count');
    const sumTotal = document.getElementById('vg-cart-total');
    const renderCart = () => {
      const g = readCart();
      const count = g.reduce((s, x) => s + (x.sl || 1), 0);
      const total = g.reduce((s, x) => s + (+x.gia || 0) * (x.sl || 1), 0);
      if (sumCount) sumCount.textContent = String(count);
      if (sumTotal) sumTotal.textContent = total ? fmtVnd(total) : (count ? 'Liên hệ báo giá' : '0đ');
      if (!g.length) {
        cartList.innerHTML = `<div class="vg-info-card"><h3>Giỏ hàng đang trống</h3><p>Khám phá 4 dòng sản phẩm chính hãng Obaria với miễn phí giao hàng toàn quốc và đóng gói che tên kín đáo.</p><div style="margin-top:16px"><a class="vg-btn vg-btn-primary" href="${ROOT}san-pham/index.html">Xem danh mục sản phẩm</a></div></div>`;
        return;
      }
      cartList.innerHTML = g.map((x, i) => `
        <div class="vg-cart-row">
          <img src="${ROOT}anh/${x.anh}" alt="${x.ten}">
          <div>
            <b style="font-size:15px;color:#163325">${x.ten}</b>
            <div style="font-size:12.5px;color:#5A7063;margin:4px 0">${x.qc}</div>
            <div style="font-size:15px;font-weight:700;color:#9A702A">${x.gia ? fmtVnd(x.gia) : 'Liên hệ báo giá'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <div class="vg-qty"><button type="button" data-gi="${i}" data-d="-1">−</button><span>${x.sl}</span><button type="button" data-gi="${i}" data-d="1">+</button></div>
            <button type="button" data-del="${i}" style="font-size:12.5px;color:#5A7063;text-decoration:underline">Xóa</button>
          </div>
        </div>
      `).join('');
    };
    cartList.addEventListener('click', e => {
      const g = readCart();
      if (e.target.dataset.gi !== undefined) {
        g[+e.target.dataset.gi].sl = Math.max(1, g[+e.target.dataset.gi].sl + (+e.target.dataset.d));
        saveCart(g); renderCart();
      } else if (e.target.dataset.del !== undefined) {
        g.splice(+e.target.dataset.del, 1);
        saveCart(g); renderCart();
      }
    });
    renderCart();
  }

  /* Trang Thanh toán & Cảm ơn */
  const checkoutForm = document.getElementById('vg-checkout-form');
  if (checkoutForm) {
    const sumBox = document.getElementById('vg-checkout-items');
    const sumPay = document.getElementById('vg-checkout-total');
    const g = readCart();
    const total = g.reduce((s, x) => s + (+x.gia || 0) * (x.sl || 1), 0);
    if (sumPay) sumPay.textContent = total ? fmtVnd(total) : 'Xác nhận qua đường dây nóng 0886.086.515';
    if (sumBox) {
      sumBox.innerHTML = g.length
        ? g.map(x => `<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(22,51,37,0.12);font-size:13.5px;color:#163325"><span>${x.ten} × <b>${x.sl}</b></span><b style="color:#9A702A;white-space:nowrap">${x.gia ? fmtVnd(x.gia * (x.sl || 1)) : 'Liên hệ'}</b></div>`).join('')
        : `<p style="font-size:13.5px;color:#5A7063">Giỏ hàng chưa có sản phẩm. <a href="${ROOT}san-pham/index.html" style="color:#21573B;font-weight:700">Chọn sản phẩm →</a></p>`;
    }
    checkoutForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(checkoutForm);
      localStorage.setItem('obaria_duoc_pham_order_v2', JSON.stringify({
        ma: 'OBR-' + Math.floor(100000 + Math.random() * 900000),
        ten: fd.get('ten'),
        sdt: fd.get('sdt'),
        diachi: fd.get('diachi'),
        kindao: fd.get('kindao') === 'on',
        items: readCart()
      }));
      saveCart([]);
      window.location.href = ROOT + 'cam-on/index.html';
    });
  }

  const thankDetail = document.getElementById('vg-thank-detail');
  if (thankDetail) {
    try {
      const ord = JSON.parse(localStorage.getItem('obaria_duoc_pham_order_v2') || 'null');
      if (ord) {
        const codeEl = document.getElementById('vg-order-code');
        if (codeEl) codeEl.textContent = ord.ma;
        thankDetail.innerHTML = `
          <p><b>Người nhận:</b> ${ord.ten} · ${ord.sdt}</p>
          <p><b>Địa chỉ giao hàng:</b> ${ord.diachi}</p>
          <p><b>Hình thức đóng gói:</b> ${ord.kindao ? 'Đóng gói kín đáo, che tên sản phẩm bên ngoài' : 'Tiêu chuẩn Obaria'}</p>
          ${ord.items && ord.items.length ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);text-align:left">${ord.items.map(x => `<div>• ${x.ten} × ${x.sl}</div>`).join('')}</div>` : ''}
        `;
      }
    } catch {}
  }

  /* ===== 7. TÌM ĐIỂM BÁN TRÊN TRANG /diem-ban/ ===== */
  const locForm = document.getElementById('vg-loc-form');
  if (locForm) {
    const selCity = document.getElementById('vg-loc-city');
    const selChan = document.getElementById('vg-loc-channel');
    const resBox = document.getElementById('vg-loc-results');
    const LOC_DATA = [
      { city: 'hanoi', channel: 'umibio', title: 'Trụ sở chính — Công ty TNHH Dược Mỹ Phẩm UMIBIO', desc: 'Biệt thự 8 Lô 1 Khu nhà ở Nam Thắng, Phường Đại Mỗ, Thành phố Hà Nội · Điện thoại: 0886.086.515' },
      { city: 'all', channel: 'pharmacy', title: 'Hệ thống Chuỗi Nhà thuốc Central Pharmacy', desc: 'Obaria chính thức phân phối tại hệ thống chuỗi nhà thuốc Central Pharmacy (được Báo Thanh Niên đưa tin).' },
      { city: 'all', channel: 'online', title: 'Trang chủ obaria.com & Kênh trực tuyến chính hãng (Miễn phí giao hàng)', desc: 'Đặt hàng tại obaria.com, đường dây nóng 0886.086.515, gian hàng chính hãng Obaria Việt Nam — Giao 2–4 ngày, đóng gói che tên sản phẩm.' },
      { city: 'hcm', channel: 'online', title: 'Khu vực TP. Hồ Chí Minh & Các tỉnh phía Nam', desc: 'Giao hàng chính hãng, kiểm hàng trước khi thanh toán và tư vấn kín đáo qua Messenger m.me/obariavietnam hoặc Zalo 0886.086.515.' },
      { city: 'danang', channel: 'online', title: 'Khu vực Đà Nẵng & Miền Trung', desc: 'Miễn phí giao hàng toàn bộ đơn hàng trực tiếp từ kho tổng Công ty TNHH Dược Mỹ Phẩm UMIBIO.' }
    ];
    const renderLoc = () => {
      const c = selCity ? selCity.value : 'all';
      const ch = selChan ? selChan.value : 'all';
      const list = LOC_DATA.filter(i => (c === 'all' || i.city === 'all' || i.city === c) && (ch === 'all' || i.channel === ch));
      if (resBox) {
        resBox.innerHTML = (list.length ? list : LOC_DATA.slice(0, 3))
          .map(i => `<div class="vg-loc-res-card"><b>${i.title}</b><p>${i.desc}</p></div>`).join('');
      }
    };
    locForm.addEventListener('submit', e => { e.preventDefault(); renderLoc(); });
    if (selCity) selCity.addEventListener('change', renderLoc);
    if (selChan) selChan.addEventListener('change', renderLoc);
    renderLoc();
  }

  /* ===== 8. NÚT HỖ TRỢ TRÒN GỌN GÓC DƯỚI PHẢI ===== */
  const concierge = document.getElementById('vg-concierge');
  const conciergeBtn = document.getElementById('vg-concierge-btn');
  if (concierge && conciergeBtn) {
    conciergeBtn.addEventListener('click', () => {
      const open = concierge.classList.toggle('open');
      conciergeBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => {
      if (!concierge.contains(e.target)) {
        concierge.classList.remove('open');
        conciergeBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
