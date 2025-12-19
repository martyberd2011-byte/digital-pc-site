/*
  Digital PC - Main Application Script
  Handles: SPA Routing, Catalog/Detail Views, Translations, Modals, Pagination
*/

(function () {
  // --- CONFIGURATION ---
  const DATA_URL = window.PRODUCTS_JSON_URL || "/data/products.json";
  const PROM_FALLBACK_URL = window.PROM_FALLBACK_URL || "https://prom.ua/ua/c3808817-digital.html";
  const TELEGRAM_URL = window.TELEGRAM_URL || "https://t.me/Digital_Pc";
  const INSTAGRAM_URL = "https://www.instagram.com/digital_pc_dnipro";
  const OLX_FALLBACK_URL = "https://www.olx.ua";
  const PHONE_NUMBER = "+380993173348";
  const PHONE_DISPLAY = "+380 99 317 33 48";

  const ITEMS_PER_PAGE = 9; // Updated to 9 per page

  // --- GLOBAL STATE ---
  let currentLang = 'uk';
  let currentPage = 1;
  let allProductsData = [];
  let currentRoute = { view: 'catalog', params: {} };

  // --- TRANSLATIONS (Partial update for new keys) ---
  const i18n = {
    uk: {
      nav_home: "Головна",
      nav_catalog: "Комп'ютери",
      nav_about: "Про нас",
      nav_contacts: "Контакти",
      nav_clients: "Клієнтам",
      nav_warranty: "Гарантія та сервіс",
      nav_delivery: "Доставка та оплата",

      back_to_catalog: "Назад до каталогу",
      buy_now: "Купити зараз",
      specs_title: "Характеристики",
      desc_title: "Опис",

      // ... previous keys ...
      hero_title: "DIGITAL PC",
      hero_subtitle: "Професійні готові ПК для геймінгу, рендерингу та офісних задач. Ми створюємо машини, які надихають на перемоги.",
      hero_btn: "Обрати комп'ютер",
      feat_title: "Наші топові збірки",
      feat_subtitle: "Кращі конфігурації для будь-яких завдань - від кіберспорту до професійного монтажу",
      btn_prom: "Купити на Prom.ua",
      btn_olx: "Купити на OLX",
      btn_order: "Замовити",
      modal_title: "Зв'язатися з нами",
      modal_telegram: "Написати в Telegram",
      modal_call: "Зателефонувати",
      modal_cancel: "Скасувати"
    },
    en: {
      nav_home: "Home",
      nav_catalog: "Computers",
      nav_about: "About Us",
      nav_contacts: "Contacts",
      nav_clients: "For Clients",
      nav_warranty: "Warranty & Service",
      nav_delivery: "Delivery & Payment",

      back_to_catalog: "Back to Catalog",
      buy_now: "Buy Now",
      specs_title: "Specifications",
      desc_title: "Description",

      // ... previous keys ...
      hero_title: "DIGITAL PC",
      hero_subtitle: "Professional ready-made PCs for gaming, rendering, and office tasks. We create machines that inspire victory.",
      hero_btn: "Choose Computer",
      feat_title: "Our Top Builds",
      feat_subtitle: "Best configurations for any task - from esports to professional editing",
      btn_prom: "Buy on Prom.ua",
      btn_olx: "Buy on OLX",
      btn_order: "Order Now",
      modal_title: "Contact Us",
      modal_telegram: "Write on Telegram",
      modal_call: "Call Us",
      modal_cancel: "Cancel"
    }
  };

  // --- UTILS ---
  const money = (n) => {
    if (n === undefined || n === null || n === "") return "";
    return Number(n).toLocaleString('uk-UA', { maximumFractionDigits: 0 }) + " ₴";
  };

  // --- ROUTING ---
  function handleHashChange() {
    const hash = window.location.hash;
    if (hash.startsWith('#product=')) {
      const id = hash.split('=')[1];
      currentRoute = { view: 'detail', params: { id } };
    } else {
      currentRoute = { view: 'catalog', params: {} };
    }
    renderApp();
  }

  // --- APP RENDERER ---
  function renderApp() {
    const catalogContainer = document.getElementById("catalog");
    const detailContainer = document.getElementById("product-detail");
    const paginationNav = document.getElementById("pagination-nav");
    const pageHeader = document.getElementById("page-header");
    const featuredContainer = document.getElementById("featured");

    // If we are on Home Page (has #featured div), render Featured products
    if (featuredContainer && !catalogContainer) {
      // Home Page - render featured products
      renderFeatured();
      // If there's a product detail hash, show detail view
      if (currentRoute.view === 'detail' && detailContainer) {
        const product = allProductsData.find(p => p.id === currentRoute.params.id);
        if (product) {
          detailContainer.style.display = 'block';
          renderDetailView(product, detailContainer);
        }
      } else if (detailContainer) {
        detailContainer.style.display = 'none';
      }
      return;
    }

    if (currentRoute.view === 'detail') {
      // Hide Catalog, Show Detail, HIDE PAGE HEADER
      if (catalogContainer) catalogContainer.style.display = 'none';
      if (paginationNav) paginationNav.style.display = 'none';
      if (pageHeader) pageHeader.style.display = 'none';

      let dContainer = detailContainer;
      if (!dContainer) {
        // Create container if not exists
        dContainer = document.createElement('div');
        dContainer.id = 'product-detail';
        dContainer.className = 'container mx-auto px-4 py-8 max-w-7xl';
        if (catalogContainer) catalogContainer.parentNode.insertBefore(dContainer, catalogContainer);
      }
      dContainer.style.display = 'block';

      const product = allProductsData.find(p => p.id === currentRoute.params.id);
      if (product) {
        renderDetailView(product, dContainer);
      } else {
        dContainer.innerHTML = `<div class="text-center py-20 text-xl">Product not found. <a href="#" class="text-blue-500 hover:underline">Back to catalog</a></div>`;
      }
    } else {
      // Show Catalog, Hide Detail, SHOW PAGE HEADER
      if (catalogContainer) {
        catalogContainer.style.display = 'grid';
        renderCatalogWithPagination(allProductsData, currentPage);
      }
      if (detailContainer) detailContainer.style.display = 'none';
      if (paginationNav) paginationNav.style.display = 'flex';
      if (pageHeader) pageHeader.style.display = 'block';
    }

    // Always ensure Featured is handled if present (e.g. on mixed pages, though usually separate)
    // On pages with #catalog, we typically don't show featured unless it's the home page mixed.
    // Assuming computers.html only has #catalog.
  }
  // --- DETAIL VIEW ---
  function renderDetailView(product, container) {
    const mainImage = (product.images && product.images.length > 0) ? product.images[0] : (product.image || '/images/placeholder.jpg');
    const price = money(product.price);
    const txtBack = i18n[currentLang].back_to_catalog || "Back";
    const txtOrder = i18n[currentLang].btn_order;
    const txtProm = i18n[currentLang].btn_prom;
    const txtOlx = i18n[currentLang].btn_olx;
    const txtSpecs = i18n[currentLang].specs_title || "Specs";
    const txtDesc = i18n[currentLang].desc_title || "Description";

    const promLink = product.url || PROM_FALLBACK_URL;
    const olxLink = product.olx_url || OLX_FALLBACK_URL;

    // Build specs grid with icons
    let specsHtml = '';
    const specIcons = {
      'Processor': 'cpu',
      'GPU': 'monitor',
      'RAM': 'layers',
      'SSD': 'hard-drive',
      'Motherboard': 'grid',
      'PSU': 'zap',
      'Case': 'box'
    };

    if (product.full_specs) {
      specsHtml = Object.entries(product.full_specs).map(([k, v]) => {
        const icon = specIcons[k] || 'check-circle';
        return `
            <div class="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div class="p-3 bg-white rounded-lg shadow-sm mr-4 text-blue-600">
                    <i data-feather="${icon}" class="w-6 h-6"></i>
                </div>
                <div>
                    <div class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">${k}</div>
                    <div class="font-bold text-gray-800 text-sm md:text-base">${v}</div>
                </div>
            </div>
        `;
      }).join('');
    }

    // Build gallery HTML
    const allImages = product.images && product.images.length > 0 ? product.images : [mainImage];
    const thumbnailsHtml = allImages.length > 1 ? allImages.map((img, idx) => `
        <img src="${img}" 
             alt="${product.title}" 
             class="w-20 h-20 object-cover rounded-lg cursor-pointer border-2 transition-all hover:border-blue-500 ${idx === 0 ? 'border-blue-600' : 'border-gray-200'}"
             onclick="changeMainImage('${img}', this)"
             loading="lazy">
    `).join('') : '';

    container.innerHTML = `
        <div class="mb-4">
            <a href="computers.html" class="inline-flex items-center text-gray-500 hover:text-blue-600 transition-colors font-medium text-lg">
                <i data-feather="arrow-left" class="w-5 h-5 mr-2"></i> ${txtBack}
            </a>
        </div>
        
        <div class="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-0">
                <!-- Image Gallery Section -->
                <div class="bg-gray-50 p-4 lg:px-8 lg:pt-2 lg:pb-8 flex flex-col items-center justify-start relative">
                     <div class="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50"></div>
                     
                     <!-- Main Image -->
                     <img id="mainProductImage" src="${mainImage}" alt="${product.title}" 
                          class="relative z-10 max-h-[500px] w-full object-contain drop-shadow-2xl transition-all duration-300 mb-4 cursor-pointer hover:scale-105"
                          data-images='${JSON.stringify(allImages)}'>
                     
                     <!-- Thumbnails -->
                     ${allImages.length > 1 ? `
                     <div class="relative z-10 flex gap-3 overflow-x-auto pb-2 max-w-full" style="scrollbar-width: thin;">
                         ${thumbnailsHtml}
                     </div>
                     ` : ''}
                </div>

                <!-- Info Section -->
                <div class="p-8 lg:p-12 flex flex-col justify-center">
                    <div class="mb-6">
                        <span class="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold tracking-wide uppercase rounded-full mb-4">In Stock</span>
                        <h1 class="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4 leading-tight tracking-tight">${product.title}</h1>
                        <div class="text-4xl font-black text-blue-600">${price}</div>
                    </div>

                    <p class="text-gray-600 text-lg leading-relaxed mb-8 text-justify font-light border-l-4 border-blue-500 pl-4">
                        ${product.description || ''}
                    </p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        ${specsHtml}
                    </div>

                    <div class="flex flex-col gap-4 mt-auto">
                         <button onclick="window.openOrderModal()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 px-8 rounded-2xl transition-all shadow-lg hover:shadow-blue-500/30 flex items-center justify-center text-xl transform hover:-translate-y-1">
                            <i data-feather="phone-call" class="w-6 h-6 mr-3"></i> ${txtOrder}
                         </button>
                         <div class="grid grid-cols-2 gap-4">
                            <a href="${promLink}" target="_blank" class="flex items-center justify-center bg-white border-2 border-purple-100 hover:border-purple-600 hover:bg-purple-50 text-purple-700 font-bold py-4 px-6 rounded-2xl transition-all text-center">
                                ${txtProm}
                            </a>
                            <a href="${olxLink}" target="_blank" class="flex items-center justify-center bg-white border-2 border-green-100 hover:border-green-600 hover:bg-green-50 text-green-700 font-bold py-4 px-6 rounded-2xl transition-all text-center">
                                ${txtOlx}
                            </a>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add gallery change function
    window.changeMainImage = function (newSrc, thumbnail) {
      const mainImg = document.getElementById('mainProductImage');
      if (mainImg) {
        mainImg.src = newSrc;
        // Update thumbnail borders
        const thumbnails = thumbnail.parentElement.querySelectorAll('img');
        thumbnails.forEach(t => t.classList.remove('border-blue-600'));
        thumbnails.forEach(t => t.classList.add('border-gray-200'));
        thumbnail.classList.remove('border-gray-200');
        thumbnail.classList.add('border-blue-600');
      }
    };

    if (window.feather) feather.replace();

    // Attach lightbox event listener to main image
    setTimeout(() => {
      const mainImg = document.getElementById('mainProductImage');
      if (mainImg) {
        const images = JSON.parse(mainImg.getAttribute('data-images') || '[]');
        mainImg.addEventListener('click', () => openLightbox(images, 0));
      }
    }, 100);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- CATALOG RENDER ---
  const getCardHTML = (p) => {
    // Determine card click action
    // We want the whole card to be clickable OR a specific button. 
    // Requirement: "Make every card clickable. On click: open a dedicated detail page"
    // We'll wrap the image/title in a link or onclick.

    const title = p.title || "PC Build";
    let specs = "";
    if (Array.isArray(p.specs)) {
      specs = p.specs.slice(0, 4).join(" • "); // Show first 4
    } else if (p.specs && typeof p.specs === 'object') {
      specs = Object.values(p.specs).slice(0, 3).join(" • ");
    } else {
      specs = p.specs;
    }
    const price = money(p.price);
    const imageUrl = (p.images && p.images.length > 0) ? p.images[0] : (p.image || '/images/placeholder.jpg');

    const txtOrder = i18n[currentLang].btn_order;
    const txtProm = i18n[currentLang].btn_prom;
    const txtOlx = i18n[currentLang].btn_olx;

    // Only standard buttons go to external, detail click goes to hash
    return `
    <div class="bg-white rounded-lg overflow-hidden shadow-lg product-card transition-all duration-300 transform hover:-translate-y-2 h-full flex flex-col group">
        <a href="computers.html#product=${p.id}" class="block relative h-64 bg-gray-100 flex items-center justify-center overflow-hidden cursor-pointer">
             <img src="${imageUrl}" alt="${title}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110">
             <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
        </a>
        <div class="p-6 flex flex-col flex-grow">
            <a href="computers.html#product=${p.id}" class="block">
                <h3 class="text-xl font-bold text-gray-900 mb-2 leading-tight hover:text-blue-600 transition-colors">${title}</h3>
            </a>
            <p class="text-gray-600 mb-4 text-sm flex-grow line-clamp-3">${specs}</p>
            <div class="flex items-center mb-4">
                 <span class="text-2xl font-bold text-blue-600">${price}</span>
            </div>
            <div class="flex flex-col gap-3 mt-auto">
                 <button onclick="window.openOrderModal()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center shadow-md hover:shadow-lg">
                    <i data-feather="phone-call" class="w-5 h-5 mr-2"></i> ${txtOrder}
                 </button>
                 <div class="grid grid-cols-2 gap-3">
                    <a href="${p.url || PROM_FALLBACK_URL}" target="_blank" class="flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-2 px-2 rounded-lg transition-colors text-center shadow hover:shadow-md">
                        ${txtProm}
                    </a>
                    <a href="${p.olx_url || OLX_FALLBACK_URL}" target="_blank" class="flex items-center justify-center bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2 px-2 rounded-lg transition-colors text-center shadow hover:shadow-md">
                        ${txtOlx}
                    </a>
                 </div>
            </div>
        </div>
    </div>
    `;
  };

  const renderCatalogWithPagination = (data, page) => {
    const catalog = document.getElementById("catalog");
    if (!catalog) return;

    const start = (page - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const pageData = data.slice(start, end);
    const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);

    // Render Cards
    catalog.innerHTML = pageData.map(getCardHTML).join("");
    if (window.feather) feather.replace();

    // Render Pagination
    let nav = document.getElementById('pagination-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'pagination-nav';
      nav.className = 'flex justify-center mt-12 mb-8';
      catalog.parentNode.insertBefore(nav, catalog.nextSibling);
    }

    // Logic for Previous/Next
    let navHTML = `<ul class="flex space-x-2">`;
    if (page > 1) {
      navHTML += `<li><button onclick="window.changePage(${page - 1})" class="px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700">←</button></li>`;
    }
    for (let i = 1; i <= totalPages; i++) {
      const activeClass = i === page ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50";
      navHTML += `<li><button onclick="window.changePage(${i})" class="px-3 py-2 border rounded-md ${activeClass}">${i}</button></li>`;
    }
    if (page < totalPages) {
      navHTML += `<li><button onclick="window.changePage(${page + 1})" class="px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700">→</button></li>`;
    }
    navHTML += `</ul>`;
    nav.innerHTML = navHTML;
  };

  const renderFeatured = () => {
    const featured = document.getElementById("featured");
    if (featured && allProductsData.length > 0) {
      // Top 6 by price
      const top6 = [...allProductsData]
        .sort((a, b) => (b.price || 0) - (a.price || 0))
        .slice(0, 6);
      featured.innerHTML = top6.map(getCardHTML).join("");
      if (window.feather) feather.replace();
    }
  };

  // --- EVENTS ---
  window.changePage = function (newPage) {
    currentPage = newPage;
    renderCatalogWithPagination(allProductsData, currentPage);
    const catSection = document.getElementById("catalog");
    if (catSection) {
      const y = catSection.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  window.openOrderModal = function () {
    createModal();
    const m = document.getElementById("order-modal");
    if (m) m.classList.remove('hidden');
  };

  window.closeModal = function () {
    const m = document.getElementById("order-modal");
    if (m) m.classList.add('hidden');
  };

  // --- INITIALIZATION ---
  async function init() {
    try {
      const res = await fetch(DATA_URL);
      if (!res.ok) throw new Error("Failed to load products");
      allProductsData = await res.json();

      // Initial Render
      handleHashChange();

    } catch (e) {
      console.error(e);
    }
  }

  // --- MODAL ---
  function createModal() {
    if (document.getElementById("order-modal")) return;
    const modalHtml = `
      <div id="order-modal" class="fixed inset-0 z-[100] hidden overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onclick="closeModal()"></div>
          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
               <!-- Modal Content Simplified for brevity -->
               <div class="text-center">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4" data-i18n="modal_title">Contact Us</h3>
                  <a href="${TELEGRAM_URL}" target="_blank" class="block w-full bg-blue-500 text-white py-2 rounded mb-2">Telegram</a>
                  <a href="tel:${PHONE_NUMBER}" class="block w-full border border-gray-300 py-2 rounded mb-2">Call ${PHONE_DISPLAY}</a>
                  <button onclick="closeModal()" class="mt-2 text-gray-500 underline">Close</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  // --- LANGUAGE ---
  window.setLanguage = function (lang) {
    if (!i18n[lang]) return;
    currentLang = lang;

    // Update data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (i18n[lang][key]) el.innerHTML = i18n[lang][key];
    });

    // Re-render current view
    renderApp();
  };

  // --- LIGHTBOX GALLERY ---
  let lightboxImages = [];
  let currentLightboxIndex = 0;

  window.openLightbox = function (images, startIndex = 0) {
    lightboxImages = images;
    currentLightboxIndex = startIndex;

    // Create lightbox if doesn't exist
    let lightbox = document.getElementById('productLightbox');
    if (!lightbox) {
      const lightboxHTML = `
        <div id="productLightbox" class="lightbox">
          <div class="lightbox-close" onclick="closeLightbox()">&times;</div>
          <div class="lightbox-arrow left" onclick="changeLightboxImage(-1)">&#10094;</div>
          <div class="lightbox-arrow right" onclick="changeLightboxImage(1)">&#10095;</div>
          <div class="lightbox-content">
            <img id="lightboxImage" class="lightbox-image" src="" alt="">
            <div class="lightbox-thumbnails" id="lightboxThumbnails"></div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', lightboxHTML);
      lightbox = document.getElementById('productLightbox');

      // Add keyboard support
      document.addEventListener('keydown', function (e) {
        if (lightbox.classList.contains('active')) {
          if (e.key === 'Escape') closeLightbox();
          if (e.key === 'ArrowLeft') changeLightboxImage(-1);
          if (e.key === 'ArrowRight') changeLightboxImage(1);
        }
      });

      // Add swipe support
      let touchStartX = 0;
      let touchEndX = 0;

      lightbox.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      lightbox.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, { passive: true });

      function handleSwipe() {
        if (Math.abs(touchStartX - touchEndX) > 50) { // Threshold 50px
          if (touchEndX < touchStartX) changeLightboxImage(1); // Swipe Left -> Next
          if (touchEndX > touchStartX) changeLightboxImage(-1); // Swipe Right -> Prev
        }
      }

      // Close on background click
      lightbox.addEventListener('click', function (e) {
        if (e.target.classList.contains('lightbox') || e.target.classList.contains('lightbox-content')) {
          closeLightbox();
        }
      });
    }

    showLightboxImage(currentLightboxIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeLightbox = function () {
    const lightbox = document.getElementById('productLightbox');
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  window.changeLightboxImage = function (direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex >= lightboxImages.length) currentLightboxIndex = 0;
    if (currentLightboxIndex < 0) currentLightboxIndex = lightboxImages.length - 1;
    showLightboxImage(currentLightboxIndex);
  };

  function showLightboxImage(index) {
    const img = document.getElementById('lightboxImage');
    const thumbnailsContainer = document.getElementById('lightboxThumbnails');

    if (img && lightboxImages[index]) {
      img.src = lightboxImages[index];

      // Update thumbnails
      if (thumbnailsContainer) {
        thumbnailsContainer.innerHTML = lightboxImages.map((src, idx) => `
          <img src="${src}" 
               class="lightbox-thumbnail ${idx === index ? 'active' : ''}" 
               onclick="showLightboxImage(${idx}); currentLightboxIndex = ${idx};"
               alt="Thumbnail ${idx + 1}">
        `).join('');
      }
    }
  }

  // Listeners
  window.addEventListener('hashchange', handleHashChange);
  document.addEventListener("DOMContentLoaded", init);

})();
