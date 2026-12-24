/* ==========================================================================
   Bruma Cocina — Interacciones
   JavaScript vanilla: navegación fija, menú móvil, enlaces simulados y año.
   ========================================================================== */

(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const toast = document.getElementById('toast');
  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Permite cerrar el panel de WhatsApp desde otros módulos (modales o menú móvil).
  let dismissWhatsApp = () => {};

  /* ------------------------------------------------------------------------
     Aviso flotante compartido (redes, copiar dirección/resumen y WhatsApp)
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      toastTimer = null;
    }, 3400);
  };

  // Copia al portapapeles con respaldo para contextos sin permiso o sin API.
  const copyToClipboard = async (text) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Sin permiso de portapapeles: se intenta el método clásico.
      }
    }

    const previousFocus = document.activeElement;
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.setAttribute('aria-hidden', 'true');
    helper.tabIndex = -1;
    helper.style.position = 'fixed';
    helper.style.top = '0';
    helper.style.left = '-9999px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);

    let copied = false;
    try {
      helper.focus({ preventScroll: true });
      helper.select();
      helper.setSelectionRange(0, helper.value.length);
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    helper.remove();
    if (previousFocus && typeof previousFocus.focus === 'function' && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
    return copied;
  };

  const copyWithToast = async (text, successMessage) => {
    const copied = await copyToClipboard(text);
    showToast(
      copied
        ? successMessage
        : 'No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.'
    );
    return copied;
  };

  /* ------------------------------------------------------------------------
     Carta: categorías, etiquetas y platos ficticios
     ------------------------------------------------------------------------ */
  const MENU_CATEGORIES = {
    entradas: 'Entradas',
    fuertes: 'Platos fuertes',
    bebidas: 'Bebidas',
    postres: 'Postres'
  };

  const MENU_TAGS = {
    vegetariano: 'Vegetariano',
    'sin-gluten': 'Sin gluten',
    picante: 'Picante',
    firma: 'Firma del chef'
  };

  const MENU_DISHES = [
    {
      id: 'tartar-trucha',
      category: 'entradas',
      name: 'Tartar de trucha de páramo',
      summary: 'Curada en cítricos, aguacate tatemado y aceite de cilantro.',
      price: 46000,
      tags: ['sin-gluten', 'firma'],
      longDescription:
        'La trucha llega del páramo y reposa doce horas entre lima, yuzu y sal de Manaure. Se sirve fría, sobre una crema de aguacate asado y un aceite verde de cilantro y sésamo, terminado con un hilo de tamari sin gluten.',
      ingredients: ['Trucha de páramo', 'Aguacate tatemado', 'Lima y yuzu', 'Aceite de cilantro', 'Sésamo tostado', 'Tamari sin gluten', 'Sal de Manaure'],
      pairing: 'Un Sauvignon Blanc bien frío o un té verde helado con jengibre.',
      allergens: ['Pescado', 'Sésamo', 'Soja']
    },
    {
      id: 'berenjenas-carbon',
      category: 'entradas',
      name: 'Berenjenas al carbón',
      summary: 'Ahumadas, con miso de café, miel de caña y sésamo.',
      price: 38000,
      tags: ['vegetariano'],
      longDescription:
        'Media berenjena asada lentamente sobre brasa de roble hasta fundirse. Se glasea con un miso de café colombiano y miel de caña, y se termina con sésamo tostado y cilantro fresco.',
      ingredients: ['Berenjena', 'Miso de café', 'Miel de caña', 'Sésamo tostado', 'Cilantro', 'Aceite de oliva'],
      pairing: 'Un tinto joven de la casa o una kombucha de café.',
      allergens: ['Soja', 'Sésamo']
    },
    {
      id: 'camarones-aji',
      category: 'entradas',
      name: 'Camarones al ají amarillo',
      summary: 'Salteados al wok con leche de coco, ají amarillo y lima.',
      price: 48000,
      tags: ['picante', 'sin-gluten'],
      longDescription:
        'Camarones del Pacífico sellados al wok con ají amarillo, leche de coco y un toque de lima. Se sirven tibios sobre pepino encurtido y un hilo de aceite de cebollín.',
      ingredients: ['Camarones del Pacífico', 'Leche de coco', 'Ají amarillo', 'Pepino encurtido', 'Lima', 'Aceite de cebollín'],
      pairing: 'Un Riesling seco o una limonada de coco bien fría.',
      allergens: ['Mariscos', 'Coco']
    },
    {
      id: 'pato-aji',
      category: 'fuertes',
      name: 'Pato confitado en su jugo',
      summary: 'Seis horas de cocción lenta, puré de arracacha y ají rocoto.',
      price: 78000,
      tags: ['picante', 'sin-gluten'],
      longDescription:
        'Muslo de pato confitado lentamente en su propia grasa durante seis horas, con la piel crujiente. Se acompaña de un puré sedoso de arracacha y una reducción de naranja y ají rocoto.',
      ingredients: ['Pato', 'Arracacha', 'Ají rocoto', 'Naranja', 'Cebollín', 'Mantequilla'],
      pairing: 'Un Pinot Noir o un tinto de altura del Valle del Cauca.',
      allergens: ['Lácteos']
    },
    {
      id: 'risotto-quinua',
      category: 'fuertes',
      name: 'Risotto de quinua y hongos',
      summary: 'Quinua cremosa, hongos de bosque, parmesano y trufa.',
      price: 62000,
      tags: ['vegetariano', 'sin-gluten'],
      longDescription:
        'Quinua blanca y roja cocida al momento con caldo de hongos, mantequilla y parmesano curado. Se corona con hongos de bosque salteados y láminas de trufa negra.',
      ingredients: ['Quinua blanca y roja', 'Hongos de bosque', 'Parmesano', 'Mantequilla', 'Trufa negra', 'Caldo de verduras'],
      pairing: 'Un Chardonnay con crianza o un té de hongos.',
      allergens: ['Lácteos']
    },
    {
      id: 'pulpo-brasa',
      category: 'fuertes',
      name: 'Pulpo a la brasa',
      summary: 'Papa criolla aplastada, ajo negro y pimentón ahumado.',
      price: 84000,
      tags: ['sin-gluten', 'firma'],
      longDescription:
        'Pulpo cocido a baja temperatura durante cuatro horas y terminado sobre brasa viva. Se sirve sobre papa criolla aplastada, con un mojo de ajo negro y pimentón ahumado.',
      ingredients: ['Pulpo', 'Papa criolla', 'Ajo negro', 'Pimentón ahumado', 'Aceite de oliva', 'Perejil'],
      pairing: 'Un Albariño o una cerveza artesanal dorada.',
      allergens: ['Mariscos']
    },
    {
      id: 'coctel-maracuya',
      category: 'bebidas',
      name: 'Cóctel de maracuyá y ají',
      summary: 'Maracuyá fresco, ají macerado, mezcal y sal ahumada con chile.',
      price: 34000,
      tags: ['picante', 'vegetariano'],
      longDescription:
        'Un cóctel vibrante que equilibra la acidez del maracuyá con un toque de mezcal artesanal y el picor sutil de un ají macerado en casa. Se termina con sal ahumada con chile en el borde.',
      ingredients: ['Maracuyá', 'Mezcal artesanal', 'Ají macerado', 'Jarabe de panela', 'Sal ahumada con chile', 'Hielo cristalino'],
      pairing: 'Ideal como aperitivo antes de las entradas.',
      allergens: []
    },
    {
      id: 'limonada-hierbas',
      category: 'bebidas',
      name: 'Limonada de hierbas y cardamomo',
      summary: 'Limón mandarino, hierbabuena, cardamomo y un toque de panela.',
      price: 22000,
      tags: ['vegetariano', 'sin-gluten'],
      longDescription:
        'Nuestra versión de la limonada de casa: limón mandarino exprimido al momento, infusión de hierbabuena y cardamomo verde, endulzada apenas con panela. Sin alcohol.',
      ingredients: ['Limón mandarino', 'Hierbabuena', 'Cardamomo verde', 'Panela', 'Agua con gas'],
      pairing: 'Acompaña muy bien las entradas y los platos vegetarianos.',
      allergens: []
    },
    {
      id: 'vino-altura',
      category: 'bebidas',
      name: 'Copa de tinto de altura',
      summary: 'Blend de uvas andinas, cereza madura y especias dulces.',
      price: 28000,
      tags: ['sin-gluten'],
      longDescription:
        'Un vino de altura elaborado con uvas cultivadas a más de 2.000 metros. Nariz de cereza madura y especias dulces, taninos sedosos y un final largo que invita a quedarse.',
      ingredients: ['Uvas andinas', 'Crianza en roble francés', 'Notas de cereza', 'Especias dulces'],
      pairing: 'Perfecto con carnes rojas, pato y quesos madurados.',
      allergens: ['Sulfitos']
    },
    {
      id: 'bruma-chocolate',
      category: 'postres',
      name: 'Bruma de chocolate y ají',
      summary: 'Chocolate 70 %, corazón de ají dulce, sal de Manaure y avellana.',
      price: 36000,
      tags: ['firma', 'vegetariano', 'picante'],
      longDescription:
        'Un bizcocho húmedo de chocolate colombiano al 70 % con un corazón líquido de ají dulce. Se sirve tibio, con sal de Manaure, avellana tostada y una quenelle de crema de cacao.',
      ingredients: ['Chocolate 70 %', 'Ají dulce', 'Mantequilla', 'Huevo', 'Avellana', 'Sal de Manaure'],
      pairing: 'Un Oporto joven o un espresso doble.',
      allergens: ['Huevo', 'Lácteos', 'Frutos secos', 'Soja']
    },
    {
      id: 'flan-panela',
      category: 'postres',
      name: 'Flan de panela y vainilla',
      summary: 'Panela quemada, vainilla de Chocó y crema batida.',
      price: 28000,
      tags: ['vegetariano', 'sin-gluten'],
      longDescription:
        'Nuestro homenaje al flan de casa: panela derretida a fuego lento, vainilla de Chocó y una textura temblorosa que se corta con la cuchara. Se sirve con crema batida apenas endulzada.',
      ingredients: ['Panela', 'Leche', 'Huevo', 'Vainilla de Chocó', 'Crema de leche'],
      pairing: 'Un café de origen o un vino de postre.',
      allergens: ['Huevo', 'Lácteos']
    },
    {
      id: 'sorbete-lulo',
      category: 'postres',
      name: 'Sorbete de lulo y hierbabuena',
      summary: 'Lulo ácido, hierbabuena fresca y crocante de panela.',
      price: 24000,
      tags: ['vegetariano', 'sin-gluten'],
      longDescription:
        'Sorbete batido al momento con pulpa de lulo y un sirope ligero de hierbabuena. Se corona con un crocante de panela y unas gotas de aceite de oliva virgen.',
      ingredients: ['Lulo', 'Hierbabuena', 'Panela', 'Aceite de oliva virgen', 'Limón'],
      pairing: 'Un Moscatel frío o un té blanco helado.',
      allergens: []
    }
  ];

  /* ------------------------------------------------------------------------
     Galería: fotografías de ambiente, cocina y barra (Unsplash)
     ------------------------------------------------------------------------ */
  const GALLERY_ITEMS = [
    {
      id: 'salon-principal',
      title: 'Salón principal',
      category: 'Ambiente',
      size: 'feature',
      photo: '1517248135467-4c7edcad34c4',
      alt: 'Comedor de un restaurante elegante con mesas de madera oscura, lámparas colgantes y grandes ventanales.',
      description:
        'Mesas de madera oscura, luz cálida y ventanales que miran al mirador. El comedor se pensó para conversaciones largas y sobremesas sin reloj.'
    },
    {
      id: 'fuego-vivo',
      title: 'Fuego vivo',
      category: 'Cocina',
      size: 'tall',
      photo: '1600565193348-f74bd3c7ccdf',
      objectPosition: '75% center',
      alt: 'Cocinero trabajando en una cocina profesional caliente, junto a ollas y fogones encendidos.',
      description:
        'Entre ollas, fogones y el calor del servicio, el cocinero mantiene el ritmo de una cocina profesional que no se detiene.'
    },
    {
      id: 'cocteleria-de-autor',
      title: 'Coctelería de autor',
      category: 'Barra',
      size: 'portrait',
      photo: '1514362545857-3bc16c4c7d1b',
      alt: 'Cóctel ámbar con hielo y romero servido en un vaso corto sobre una barra de madera.',
      description:
        'Destilados colombianos, cítricos de temporada y hielo tallado a mano. La barra es el preludio perfecto antes de pasar a la mesa.'
    },
    {
      id: 'el-pase',
      title: 'El pase',
      category: 'Cocina',
      size: 'small',
      photo: '1577219491135-ce391730fb2c',
      objectPosition: 'center 20%',
      alt: 'Chef terminando un plato con hierbas frescas bajo lámparas cálidas en el pase de cocina.',
      description:
        'El último toque antes de salir a la mesa: hierbas frescas, precisión y el brillo cálido de las lámparas del pase.'
    },
    {
      id: 'brasa-de-roble',
      title: 'Brasa de roble',
      category: 'Cocina',
      size: 'small',
      photo: '1555939594-58d7cb561ad1',
      alt: 'Brochetas y vegetales asados a la parrilla con papas doradas y salsa roja de la casa.',
      description:
        'Cortes y vegetales marcados sobre brasa de roble, con salsas de la casa y guarniciones para compartir al centro.'
    },
    {
      id: 'mesa-compartida',
      title: 'Mesa compartida',
      category: 'Ambiente',
      size: 'small',
      photo: '1510812431401-41d2bd2722f3',
      alt: 'Varias personas brindando con copas de vino tinto alrededor de una mesa.',
      description:
        'Copas que se cruzan, platos al centro y sobremesas que se alargan. Así entendemos la hospitalidad en Bruma.'
    }
  ];

  // URL de Unsplash con ancho y calidad según el uso (miniatura o visor).
  const galleryImageUrl = (photo, width, quality = 80) =>
    `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=${width}&q=${quality}`;

  // Formato de precio en pesos colombianos: 46000 -> "$46.000"
  const formatPrice = (price) => `$${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

  /* ------------------------------------------------------------------------
     Horarios de la casa y utilidades de fecha/hora (hora local)
     ------------------------------------------------------------------------ */
  const RESTAURANT_SCHEDULE = [
    { day: 0, label: 'Domingo', short: 'Dom', open: 12 * 60, close: 16 * 60 },
    { day: 1, label: 'Lunes', short: 'Lun', open: null, close: null },
    { day: 2, label: 'Martes', short: 'Mar', open: 12 * 60, close: 21 * 60 },
    { day: 3, label: 'Miércoles', short: 'Mié', open: 12 * 60, close: 21 * 60 },
    { day: 4, label: 'Jueves', short: 'Jue', open: 12 * 60, close: 21 * 60 },
    { day: 5, label: 'Viernes', short: 'Vie', open: 12 * 60, close: 22 * 60 + 30 },
    { day: 6, label: 'Sábado', short: 'Sáb', open: 12 * 60, close: 22 * 60 + 30 }
  ];

  const RESTAURANT_ADDRESS = 'Calle del Mirador #45-18, Bogotá';

  const formatMinutes = (minutes) => {
    const hours24 = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours24 >= 12 ? 'p. m.' : 'a. m.';
    const hours12 = hours24 % 12 || 12;
    return `${hours12}:${String(mins).padStart(2, '0')} ${period}`;
  };

  const getTodayISO = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  };

  const parseDateInput = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return null;
    }
    return date;
  };

  const formatLongDate = (date) => {
    try {
      const text = new Intl.DateTimeFormat('es-CO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
      return text.charAt(0).toUpperCase() + text.slice(1);
    } catch (error) {
      const dd = String(date.getDate()).padStart(2, '0');
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      return `${dd}/${mm}/${date.getFullYear()}`;
    }
  };

  const isSameLocalDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  // Franjas cada 30 minutos; la última reserva es 30 minutos antes del cierre.
  // Si la fecha elegida es hoy, solo devuelve franjas con al menos 30 min de margen.
  const buildTimeSlots = (date) => {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return [];
    const entry = RESTAURANT_SCHEDULE[date.getDay()];
    if (!entry || entry.open == null) return [];

    const now = new Date();
    let minMinutes = entry.open;
    if (isSameLocalDay(date, now)) {
      const nowMinutes =
        now.getHours() * 60 +
        now.getMinutes() +
        (now.getSeconds() > 0 || now.getMilliseconds() > 0 ? 1 : 0);
      minMinutes = Math.max(minMinutes, nowMinutes + 30);
    }

    const slots = [];
    for (let minutes = entry.open; minutes <= entry.close - 30; minutes += 30) {
      if (minutes < minMinutes) continue;
      const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
      const mins = String(minutes % 60).padStart(2, '0');
      slots.push({ value: `${hours}:${mins}`, label: formatMinutes(minutes) });
    }
    return slots;
  };

  // Icono de flecha creado con DOM (sin innerHTML)
  const createArrowIcon = () => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M5 12h14m-6-6 6 6-6 6');
    svg.appendChild(path);
    return svg;
  };

  // Icono «+» del indicador de ampliar (SVG con trazos independientes, sin pseudo-elementos)
  const createPlusIcon = () => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const horizontal = document.createElementNS(svgNS, 'path');
    horizontal.setAttribute('d', 'M5 12h14');
    const vertical = document.createElementNS(svgNS, 'path');
    vertical.setAttribute('d', 'M12 5v14');
    svg.append(horizontal, vertical);
    return svg;
  };

  // Etiqueta dietaria reutilizable (tarjetas y modal)
  const createDishTag = (tagKey) => {
    const tag = document.createElement('li');
    tag.className = 'dish-tag';
    if (tagKey === 'firma') tag.classList.add('dish-tag--firma');
    if (tagKey === 'picante') tag.classList.add('dish-tag--picante');
    tag.textContent = MENU_TAGS[tagKey] || tagKey;
    return tag;
  };

  /* ------------------------------------------------------------------------
     Fondo de la barra de navegación al hacer scroll
     ------------------------------------------------------------------------ */
  const initHeaderScroll = () => {
    if (!header) return;

    let ticking = false;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    };

    update();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  };

  /* ------------------------------------------------------------------------
     Menú móvil accesible
     ------------------------------------------------------------------------ */
  const initMobileMenu = () => {
    if (!header || !navToggle || !mobileMenu) return;

    const body = document.body;
    const focusableSelector = 'a[href], button:not([disabled])';
    let isOpen = false;
    let focusTimer = null;

    const openMenu = ({ focusFirst = false } = {}) => {
      if (isOpen || desktopQuery.matches) return;
      isOpen = true;
      dismissWhatsApp();

      window.clearTimeout(focusTimer);
      mobileMenu.removeAttribute('inert');
      mobileMenu.setAttribute('aria-hidden', 'false');
      mobileMenu.classList.add('is-open');
      header.classList.add('menu-open');
      body.classList.add('menu-open');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Cerrar menú de navegación');

      // Solo movemos el foco al primer enlace cuando el menú se abre con teclado.
      // Con ratón o tacto el foco permanece en el botón (y Tab entra al menú).
      const firstLink = mobileMenu.querySelector('a[href]');
      if (focusFirst && firstLink) {
        focusTimer = window.setTimeout(() => {
          if (isOpen) firstLink.focus({ preventScroll: true });
        }, 170);
      }
    };

    const closeMenu = ({ returnFocus = true } = {}) => {
      if (!isOpen) return;
      isOpen = false;

      window.clearTimeout(focusTimer);
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      mobileMenu.setAttribute('inert', '');
      header.classList.remove('menu-open');
      body.classList.remove('menu-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');

      if (returnFocus) {
        navToggle.focus({ preventScroll: true });
      }
    };

    navToggle.addEventListener('click', (event) => {
      if (isOpen) {
        closeMenu();
      } else {
        // event.detail === 0 indica activación por teclado (Enter o Espacio).
        openMenu({ focusFirst: event.detail === 0 });
      }
    });

    // Al pulsar un enlace se cierra el menú y continúa la navegación por ancla.
    mobileMenu.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => closeMenu({ returnFocus: false }));
    });

    // El logotipo sigue visible sobre el menú: también lo cierra.
    const brandLink = header.querySelector('.brand');
    if (brandLink) {
      brandLink.addEventListener('click', () => {
        if (isOpen) closeMenu({ returnFocus: false });
      });
    }

    // Escape cierra el menú; Tab queda atrapado entre el botón y sus enlaces.
    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = [navToggle, ...mobileMenu.querySelectorAll(focusableSelector)].filter(
        (element) => element.getClientRects().length > 0
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !focusable.includes(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !focusable.includes(active)) {
        event.preventDefault();
        first.focus();
      }
    });

    // Si la ventana pasa a escritorio, el menú móvil se cierra solo.
    const onBreakpointChange = (event) => {
      if (event.matches) closeMenu({ returnFocus: false });
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onBreakpointChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(onBreakpointChange);
    }
  };

  /* ------------------------------------------------------------------------
     Enlaces a redes sociales simulados
     ------------------------------------------------------------------------ */
  const initSocialLinks = () => {
    const links = document.querySelectorAll('[data-social]');
    if (!links.length) return;

    links.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        showToast(`${link.dataset.social} es un enlace simulado en esta demostración.`);
      });
    });
  };

  /* ------------------------------------------------------------------------
     Horario de hoy en el menú móvil
     ------------------------------------------------------------------------ */
  const initTodayHours = () => {
    const target = document.getElementById('today-hours');
    if (!target) return;

    const today = RESTAURANT_SCHEDULE[new Date().getDay()];
    const isOpenToday = today && today.open != null;
    target.textContent = isOpenToday
      ? `${formatMinutes(today.open)} – ${formatMinutes(today.close)}`
      : 'Cerrado';
  };

  /* ------------------------------------------------------------------------
     Año del aviso de copyright
     ------------------------------------------------------------------------ */
  const initCurrentYear = () => {
    const year = document.getElementById('current-year');
    if (year) year.textContent = String(new Date().getFullYear());
  };

  /* ------------------------------------------------------------------------
     Scrollspy: resalta Inicio, Menú, Galería o Reservas según la sección visible
     ------------------------------------------------------------------------ */
  const initScrollSpy = () => {
    if (!('IntersectionObserver' in window)) return;

    const sections = ['inicio', 'menu', 'galeria', 'reservas']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length < 2) return;

    const links = Array.from(
      document.querySelectorAll(
        '.nav-link[href^="#"], .nav-cta[href^="#"], .mobile-nav__link[href^="#"]'
      )
    );

    const linksBySection = new Map();
    sections.forEach((section) => {
      linksBySection.set(
        section.id,
        links.filter((link) => link.getAttribute('href') === `#${section.id}`)
      );
    });

    let activeId = 'inicio';

    const setActive = (id) => {
      if (!linksBySection.has(id) || id === activeId) return;
      activeId = id;

      linksBySection.forEach((sectionLinks, sectionId) => {
        const isActive = sectionId === id;
        sectionLinks.forEach((link) => {
          link.classList.toggle('is-active', isActive);
          if (isActive) {
            link.setAttribute('aria-current', 'page');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    };

    // Una franja fina en el centro del viewport decide qué sección está activa.
    const visible = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        });

        // Si dos secciones coinciden en el borde, gana la que llega después.
        const next = [...sections].reverse().find((section) => visible.has(section.id));
        if (next) setActive(next.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  };

  /* ------------------------------------------------------------------------
     Revelado suave al hacer scroll (cabecera, barra de filtros, tarjetas,
     sección de galería y sección de reservas)
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  const prepareReveal = (element, index = 0) => {
    if (!revealObserver) return;

    const delay = Math.min(index, 6) * 65;
    element.style.setProperty('--reveal-delay', `${delay}ms`);
    element.classList.add('reveal-scroll');
    revealObserver.observe(element);
  };

  const initScrollReveal = () => {
    const menu = document.getElementById('menu');
    const gallery = document.getElementById('galeria');
    const reserve = document.getElementById('reservas');
    if (
      (!menu && !gallery && !reserve) ||
      reducedMotionQuery.matches ||
      !('IntersectionObserver' in window)
    ) {
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' }
    );

    if (menu) {
      menu.querySelectorAll('[data-menu-reveal]').forEach((element, index) => {
        prepareReveal(element, index);
      });
    }

    if (gallery) {
      gallery.querySelectorAll('[data-gallery-reveal]').forEach((element, index) => {
        prepareReveal(element, index);
      });
    }

    if (reserve) {
      reserve.querySelectorAll('[data-reserve-reveal]').forEach((element, index) => {
        prepareReveal(element, index);
      });
    }
  };

  /* ------------------------------------------------------------------------
     Carta: filtros por categoría y etiqueta dietaria
     ------------------------------------------------------------------------ */
  const initMenu = () => {
    const grid = document.getElementById('menu-grid');
    const tabs = Array.from(document.querySelectorAll('#menu-category-tabs [role="tab"]'));
    const dietButtons = Array.from(document.querySelectorAll('#menu-diet-filters [data-diet]'));
    const status = document.getElementById('menu-status');
    const empty = document.getElementById('menu-empty');
    const reset = document.getElementById('menu-reset');

    if (!grid || !tabs.length) return;

    const state = { category: 'todos', diet: 'todos' };
    let filterTimer = null;

    const matchesFilters = (dish) => {
      const categoryMatch = state.category === 'todos' || dish.category === state.category;
      const dietMatch = state.diet === 'todos' || dish.tags.includes(state.diet);
      return categoryMatch && dietMatch;
    };

    const createDishCard = (dish, position) => {
      const card = document.createElement('article');
      card.className = 'dish-card';
      card.setAttribute('aria-labelledby', `dish-${dish.id}-name`);

      const index = document.createElement('span');
      index.className = 'dish-card__index';
      index.setAttribute('aria-hidden', 'true');
      index.textContent = String(position).padStart(2, '0');

      const category = document.createElement('p');
      category.className = 'dish-card__category';
      category.textContent = MENU_CATEGORIES[dish.category];

      const name = document.createElement('h3');
      name.className = 'dish-card__name';
      name.id = `dish-${dish.id}-name`;
      name.textContent = dish.name;

      const desc = document.createElement('p');
      desc.className = 'dish-card__desc';
      desc.textContent = dish.summary;

      const tags = document.createElement('ul');
      tags.className = 'dish-card__tags';
      dish.tags.forEach((tagKey) => tags.appendChild(createDishTag(tagKey)));

      const footer = document.createElement('div');
      footer.className = 'dish-card__footer';

      const price = document.createElement('p');
      price.className = 'dish-card__price';
      price.textContent = formatPrice(dish.price);

      const more = document.createElement('span');
      more.className = 'dish-card__more';
      const moreText = document.createElement('span');
      moreText.textContent = 'Ver detalle';
      more.append(moreText, createArrowIcon());

      footer.append(price, more);

      // Botón que cubre toda la tarjeta: accesible con teclado y lector de pantalla.
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'dish-card__trigger';
      trigger.dataset.dishId = dish.id;
      trigger.setAttribute('aria-label', `Ver detalle de ${dish.name}`);
      trigger.setAttribute('aria-haspopup', 'dialog');

      card.append(index, category, name, desc, tags, footer, trigger);
      return card;
    };

    const renderDishes = () => {
      const visibleDishes = MENU_DISHES.filter(matchesFilters);
      const fragment = document.createDocumentFragment();
      const cards = [];

      visibleDishes.forEach((dish) => {
        const position = MENU_DISHES.indexOf(dish) + 1;
        const card = createDishCard(dish, position);
        cards.push(card);
        fragment.appendChild(card);
      });

      grid.replaceChildren(fragment);

      const isEmpty = visibleDishes.length === 0;
      grid.hidden = isEmpty;
      if (empty) empty.hidden = !isEmpty;

      if (status) {
        if (isEmpty) {
          status.textContent = 'Sin platos para esta combinación';
        } else if (visibleDishes.length === 1) {
          status.textContent = 'Mostrando 1 plato';
        } else {
          status.textContent = `Mostrando ${visibleDishes.length} platos`;
        }
      }

      cards.forEach((card, index) => prepareReveal(card, index));
    };

    const applyFilters = ({ afterRender = null } = {}) => {
      window.clearTimeout(filterTimer);

      if (reducedMotionQuery.matches) {
        grid.classList.remove('is-filtering');
        renderDishes();
        if (afterRender) afterRender();
        return;
      }

      // Fundido breve de la cuadrícula antes de sustituir las tarjetas.
      grid.classList.add('is-filtering');
      filterTimer = window.setTimeout(() => {
        renderDishes();
        grid.classList.remove('is-filtering');
        if (afterRender) afterRender();
      }, 170);
    };

    const syncCategoryUI = () => {
      tabs.forEach((tab) => {
        const selected = tab.dataset.category === state.category;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
        if (selected) grid.setAttribute('aria-labelledby', tab.id);
      });
    };

    const syncDietUI = () => {
      dietButtons.forEach((button) => {
        button.setAttribute('aria-pressed', button.dataset.diet === state.diet ? 'true' : 'false');
      });
    };

    const selectCategory = (category) => {
      state.category = category;
      syncCategoryUI();
      applyFilters();
    };

    const selectDiet = (diet) => {
      state.diet = diet;
      syncDietUI();
      applyFilters();
    };

    const resetFilters = (afterRender = null) => {
      state.category = 'todos';
      state.diet = 'todos';
      syncCategoryUI();
      syncDietUI();
      applyFilters({ afterRender });
    };

    // Pestañas de categoría con navegación por flechas, Inicio y Fin.
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        if (tab.dataset.category !== state.category) selectCategory(tab.dataset.category);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;

        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex === null) return;
        event.preventDefault();

        const nextTab = tabs[nextIndex];
        nextTab.focus();
        if (nextTab.dataset.category !== state.category) selectCategory(nextTab.dataset.category);
      });
    });

    dietButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (button.dataset.diet !== state.diet) selectDiet(button.dataset.diet);
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        resetFilters(() => {
          const firstTrigger = grid.querySelector('.dish-card__trigger');
          if (firstTrigger) firstTrigger.focus({ preventScroll: true });
        });
      });
    }

    syncCategoryUI();
    syncDietUI();
    renderDishes();
  };

  /* ------------------------------------------------------------------------
     Modal accesible de detalle del plato
     ------------------------------------------------------------------------ */
  const initDishModal = () => {
    const modal = document.getElementById('dish-modal');
    const modalBody = document.getElementById('dish-modal-body');
    const closeButton = document.getElementById('dish-modal-close');
    const grid = document.getElementById('menu-grid');

    if (!modal || !modalBody || !closeButton || !grid) return;

    const backdrop = modal.querySelector('[data-modal-close]');
    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let isOpen = false;
    let lastFocused = null;
    let openFrame = null;

    const createLabel = (text) => {
      const label = document.createElement('h3');
      label.className = 'dish-modal__label';
      label.textContent = text;
      return label;
    };

    const renderDishDetail = (dish) => {
      const fragment = document.createDocumentFragment();

      const category = document.createElement('p');
      category.className = 'dish-modal__category';
      category.textContent = MENU_CATEGORIES[dish.category];

      const title = document.createElement('h2');
      title.className = 'dish-modal__title';
      title.id = 'dish-modal-title';
      title.textContent = dish.name;

      const summary = document.createElement('p');
      summary.className = 'dish-modal__summary';
      summary.textContent = dish.summary;

      const meta = document.createElement('div');
      meta.className = 'dish-modal__meta';

      const price = document.createElement('p');
      price.className = 'dish-modal__price';
      price.textContent = formatPrice(dish.price);

      const tags = document.createElement('ul');
      tags.className = 'dish-modal__tags';
      dish.tags.forEach((tagKey) => tags.appendChild(createDishTag(tagKey)));
      meta.append(price, tags);

      const longDescription = document.createElement('p');
      longDescription.className = 'dish-modal__long';
      longDescription.textContent = dish.longDescription;

      const details = document.createElement('div');
      details.className = 'dish-modal__details';

      const ingredientsBlock = document.createElement('div');
      ingredientsBlock.appendChild(createLabel('Ingredientes principales'));
      const ingredients = document.createElement('ul');
      ingredients.className = 'dish-modal__ingredients';
      dish.ingredients.forEach((ingredient) => {
        const item = document.createElement('li');
        item.textContent = ingredient;
        ingredients.appendChild(item);
      });
      ingredientsBlock.appendChild(ingredients);

      const side = document.createElement('div');
      side.className = 'dish-modal__side';

      const pairingBlock = document.createElement('div');
      pairingBlock.appendChild(createLabel('Maridaje sugerido'));
      const pairing = document.createElement('p');
      pairing.className = 'dish-modal__pairing';
      pairing.textContent = dish.pairing;
      pairingBlock.appendChild(pairing);

      const allergensBlock = document.createElement('div');
      allergensBlock.appendChild(createLabel('Alérgenos'));
      const allergens = document.createElement('ul');
      allergens.className = 'dish-modal__allergens';

      if (dish.allergens.length) {
        dish.allergens.forEach((allergen) => {
          const item = document.createElement('li');
          item.textContent = allergen;
          allergens.appendChild(item);
        });
      } else {
        const none = document.createElement('li');
        none.className = 'is-none';
        none.textContent = 'Sin alérgenos declarados';
        allergens.appendChild(none);
      }
      allergensBlock.appendChild(allergens);

      side.append(pairingBlock, allergensBlock);
      details.append(ingredientsBlock, side);

      const footnote = document.createElement('p');
      footnote.className = 'dish-modal__footnote';
      footnote.textContent =
        'Precio en pesos colombianos, impuestos incluidos. Si tienes alguna alergia o restricción alimentaria, indícanoslo y ajustamos el plato.';

      fragment.append(category, title, summary, meta, longDescription, details, footnote);

      modalBody.replaceChildren(fragment);
      modalBody.scrollTop = 0;
    };

    const getFocusable = () =>
      Array.from(modal.querySelectorAll(focusableSelector)).filter(
        (element) => element.getClientRects().length > 0
      );

    const openModal = (dishId, trigger) => {
      const dish = MENU_DISHES.find((item) => item.id === dishId);
      if (!dish || isOpen) return;

      dismissWhatsApp();
      isOpen = true;
      lastFocused = trigger || document.activeElement;

      renderDishDetail(dish);
      modal.removeAttribute('inert');
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('is-open');
      document.body.classList.add('modal-open');

      window.cancelAnimationFrame(openFrame);
      openFrame = window.requestAnimationFrame(() => {
        if (isOpen) closeButton.focus({ preventScroll: true });
      });
    };

    const closeModal = ({ returnFocus = true } = {}) => {
      if (!isOpen) return;
      isOpen = false;

      window.cancelAnimationFrame(openFrame);
      modal.classList.remove('is-open');
      document.body.classList.remove('modal-open');

      const target =
        lastFocused && lastFocused.isConnected
          ? lastFocused
          : grid.querySelector('.dish-card__trigger');

      if (returnFocus && target) {
        target.focus({ preventScroll: true });
      } else if (modal.contains(document.activeElement)) {
        document.activeElement.blur();
      }

      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('inert', '');
      lastFocused = null;
    };

    // Delegación: las tarjetas se vuelven a crear al filtrar.
    grid.addEventListener('click', (event) => {
      const trigger = event.target.closest('.dish-card__trigger');
      if (!trigger || !grid.contains(trigger)) return;
      openModal(trigger.dataset.dishId, trigger);
    });

    closeButton.addEventListener('click', () => closeModal());
    if (backdrop) backdrop.addEventListener('click', () => closeModal());

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        closeButton.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !focusable.includes(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !focusable.includes(active)) {
        event.preventDefault();
        first.focus();
      }
    });
  };

  /* ------------------------------------------------------------------------
     Galería: miniaturas, carga segura y visor a pantalla completa
     ------------------------------------------------------------------------ */
  const initGallery = () => {
    const grid = document.getElementById('gallery-grid');
    const lightbox = document.getElementById('gallery-lightbox');
    const stage = document.getElementById('lightbox-stage');
    const counter = document.getElementById('lightbox-counter');
    const categoryEl = document.getElementById('lightbox-category');
    const titleEl = document.getElementById('lightbox-title');
    const descEl = document.getElementById('lightbox-desc');
    const caption = lightbox ? lightbox.querySelector('.lightbox__caption') : null;
    const closeButton = document.getElementById('lightbox-close');
    const prevButton = document.getElementById('lightbox-prev');
    const nextButton = document.getElementById('lightbox-next');

    if (!grid || !lightbox || !stage || !closeButton || !prevButton || !nextButton) return;
    if (!GALLERY_ITEMS.length) return;

    const backdrop = lightbox.querySelector('[data-lightbox-close]');
    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const total = GALLERY_ITEMS.length;
    let currentIndex = 0;
    let isOpen = false;
    let lastFocused = null;
    let openFrame = null;
    let swapFrame = null;

    // Bloque estético cuando una fotografía externa no carga.
    const createFallback = (item) => {
      const fallback = document.createElement('div');
      fallback.className = 'gallery-fallback';

      const mark = document.createElement('span');
      mark.className = 'gallery-fallback__mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = 'B';

      const heading = document.createElement('p');
      heading.className = 'gallery-fallback__title';
      heading.textContent = item.title;

      const note = document.createElement('p');
      note.className = 'gallery-fallback__note';
      note.textContent = 'Imagen no disponible por el momento.';

      fallback.append(mark, heading, note);
      return fallback;
    };

    const createGalleryItem = (item, index) => {
      const figure = document.createElement('figure');
      figure.className = `gallery-item gallery-item--${item.size}`;

      const media = document.createElement('div');
      media.className = 'gallery-item__media';

      const img = document.createElement('img');
      img.className = 'gallery-item__img';
      img.src = galleryImageUrl(item.photo, 960, 78);
      img.alt = item.alt;
      img.width = 960;
      img.height = 720;
      img.loading = 'lazy';
      img.decoding = 'async';
      if (item.objectPosition) img.style.objectPosition = item.objectPosition;

      // Si la URL externa falla, se sustituye por un bloque oscuro con el título.
      img.addEventListener('error', () => {
        figure.classList.add('is-failed');
        media.classList.add('is-failed');
        img.remove();
        media.prepend(createFallback(item));
      });

      const veil = document.createElement('span');
      veil.className = 'gallery-item__veil';
      veil.setAttribute('aria-hidden', 'true');

      media.append(img, veil);

      const expand = document.createElement('span');
      expand.className = 'gallery-item__expand';
      expand.setAttribute('aria-hidden', 'true');
      expand.append(createPlusIcon());

      const captionBox = document.createElement('figcaption');
      captionBox.className = 'gallery-item__caption';

      const category = document.createElement('span');
      category.className = 'gallery-item__category';
      category.textContent = item.category;

      const title = document.createElement('span');
      title.className = 'gallery-item__title';
      title.textContent = item.title;

      captionBox.append(category, title);

      // Botón que cubre toda la fotografía: accesible con teclado y lector de pantalla.
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'gallery-item__trigger';
      trigger.dataset.galleryIndex = String(index);
      trigger.setAttribute('aria-label', `Ampliar fotografía: ${item.title} (${item.category})`);
      trigger.setAttribute('aria-haspopup', 'dialog');

      figure.append(media, expand, captionBox, trigger);
      return figure;
    };

    /* --- Visor a pantalla completa --- */
    const renderStage = (item) => {
      const img = document.createElement('img');
      img.className = 'lightbox__img';
      img.src = galleryImageUrl(item.photo, 1800, 82);
      img.alt = item.alt;
      img.width = 1800;
      img.height = 1200;
      img.decoding = 'async';

      img.addEventListener('error', () => {
        stage.classList.add('is-failed');
        img.remove();
        stage.prepend(createFallback(item));
      });

      stage.classList.remove('is-failed');
      stage.replaceChildren(img);
    };

    const preloadNeighbors = (index) => {
      [-1, 1].forEach((step) => {
        const neighbor = GALLERY_ITEMS[(index + step + total) % total];
        if (!neighbor) return;
        const preload = new Image();
        preload.src = galleryImageUrl(neighbor.photo, 1800, 82);
      });
    };

    const renderSlide = (index) => {
      currentIndex = (index + total) % total;
      const item = GALLERY_ITEMS[currentIndex];

      renderStage(item);

      if (counter) counter.textContent = `${currentIndex + 1} / ${total}`;
      if (categoryEl) categoryEl.textContent = item.category;
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.description;

      if (caption) {
        window.cancelAnimationFrame(swapFrame);
        caption.classList.remove('is-refreshing');
        void caption.offsetWidth; // reinicia la animación de entrada del pie de foto
        caption.classList.add('is-refreshing');
      }

      preloadNeighbors(currentIndex);
    };

    const getFocusable = () =>
      Array.from(lightbox.querySelectorAll(focusableSelector)).filter(
        (element) => element.getClientRects().length > 0
      );

    const openLightbox = (index, trigger) => {
      if (isOpen) return;
      dismissWhatsApp();
      isOpen = true;
      lastFocused = trigger || document.activeElement;

      renderSlide(index);
      lightbox.removeAttribute('inert');
      lightbox.setAttribute('aria-hidden', 'false');
      lightbox.classList.add('is-open');
      document.body.classList.add('modal-open');

      window.cancelAnimationFrame(openFrame);
      openFrame = window.requestAnimationFrame(() => {
        if (isOpen) closeButton.focus({ preventScroll: true });
      });
    };

    const closeLightbox = ({ returnFocus = true } = {}) => {
      if (!isOpen) return;
      isOpen = false;

      window.cancelAnimationFrame(openFrame);
      lightbox.classList.remove('is-open');
      document.body.classList.remove('modal-open');

      const target =
        lastFocused && lastFocused.isConnected
          ? lastFocused
          : grid.querySelector('.gallery-item__trigger');

      if (returnFocus && target) {
        target.focus({ preventScroll: true });
      } else if (lightbox.contains(document.activeElement)) {
        document.activeElement.blur();
      }

      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.setAttribute('inert', '');
      lastFocused = null;
    };

    const showSlide = (step) => {
      if (!isOpen) return;
      renderSlide(currentIndex + step);
    };

    /* --- Eventos --- */
    grid.addEventListener('click', (event) => {
      const trigger = event.target.closest('.gallery-item__trigger');
      if (!trigger || !grid.contains(trigger)) return;
      const index = Number(trigger.dataset.galleryIndex);
      if (Number.isInteger(index)) openLightbox(index, trigger);
    });

    closeButton.addEventListener('click', () => closeLightbox());
    if (backdrop) backdrop.addEventListener('click', () => closeLightbox());
    prevButton.addEventListener('click', () => showSlide(-1));
    nextButton.addEventListener('click', () => showSlide(1));

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showSlide(-1);
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        showSlide(1);
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        closeButton.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !focusable.includes(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !focusable.includes(active)) {
        event.preventDefault();
        first.focus();
      }
    });

    /* --- Render inicial de las miniaturas --- */
    const fragment = document.createDocumentFragment();
    const figures = [];

    GALLERY_ITEMS.forEach((item, index) => {
      const figure = createGalleryItem(item, index);
      figures.push(figure);
      fragment.appendChild(figure);
    });

    grid.replaceChildren(fragment);
    figures.forEach((figure, index) => prepareReveal(figure, index));
  };

  /* ------------------------------------------------------------------------
     Reservas: formulario simulado con validación en tiempo real y
     confirmación renderizada solo con textContent (sin innerHTML)
     ------------------------------------------------------------------------ */
  const initReserve = () => {
    const section = document.getElementById('reservas');
    const form = document.getElementById('reserve-form');
    const success = document.getElementById('reserve-success');
    const successList = document.getElementById('reserve-success-list');
    const successCode = document.getElementById('reserve-success-code');
    const copyButton = document.getElementById('reserve-copy');
    const againButton = document.getElementById('reserve-again');

    if (!section || !form || !success || !successList || !copyButton || !againButton) return;

    const fields = {
      name: document.getElementById('reserve-name'),
      email: document.getElementById('reserve-email'),
      phone: document.getElementById('reserve-phone'),
      date: document.getElementById('reserve-date'),
      time: document.getElementById('reserve-time'),
      party: document.getElementById('reserve-party'),
      occasion: document.getElementById('reserve-occasion'),
      notes: document.getElementById('reserve-notes'),
      website: document.getElementById('reserve-website')
    };

    const errors = {
      name: document.getElementById('reserve-name-error'),
      email: document.getElementById('reserve-email-error'),
      phone: document.getElementById('reserve-phone-error'),
      date: document.getElementById('reserve-date-error'),
      time: document.getElementById('reserve-time-error'),
      party: document.getElementById('reserve-party-error'),
      notes: document.getElementById('reserve-notes-error')
    };

    if (
      Object.values(fields).some((field) => !field) ||
      Object.values(errors).some((error) => !error)
    ) {
      return;
    }

    const timeHint = document.getElementById('reserve-time-hint');
    const notesCount = document.getElementById('reserve-notes-count');
    const notesMax = 240;

    const OCCASION_LABELS = {
      ninguna: 'Ninguna',
      cumpleanos: 'Cumpleaños',
      aniversario: 'Aniversario',
      negocios: 'Cena de negocios',
      celebracion: 'Celebración especial'
    };

    const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const FIELD_ORDER = ['name', 'email', 'phone', 'date', 'time', 'party', 'notes'];

    let lastDateValue = '';
    let lastSummary = '';

    /* --- Fecha y hora --- */
    const setDateFloor = () => {
      fields.date.min = getTodayISO();
    };

    const getScheduleForDate = () => {
      const date = parseDateInput(fields.date.value);
      if (!date) return { date: null, entry: null };
      return { date, entry: RESTAURANT_SCHEDULE[date.getDay()] };
    };

    const populateTimeOptions = () => {
      const { date, entry } = getScheduleForDate();
      const previous = fields.time.value;

      fields.time.replaceChildren();

      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.disabled = true;
      placeholder.selected = true;

      if (!date) {
        fields.time.disabled = true;
        placeholder.textContent = 'Elige primero la fecha';
        fields.time.appendChild(placeholder);
        fields.time.value = '';
        if (timeHint) {
          timeHint.textContent = 'Elige una fecha para ver las franjas disponibles.';
          timeHint.classList.remove('is-warning');
        }
        return;
      }

      if (!entry || entry.open == null) {
        fields.time.disabled = true;
        placeholder.textContent = 'Cerrado los lunes';
        fields.time.appendChild(placeholder);
        fields.time.value = '';
        if (timeHint) {
          timeHint.textContent = 'Los lunes permanecemos cerrados. Elige otro día para tu reserva.';
          timeHint.classList.add('is-warning');
        }
        return;
      }

      const slots = buildTimeSlots(date);
      const isToday = isSameLocalDay(date, new Date());

      if (!slots.length) {
        fields.time.disabled = true;
        placeholder.textContent = 'Sin franjas disponibles hoy';
        fields.time.appendChild(placeholder);
        fields.time.value = '';
        if (timeHint) {
          timeHint.textContent =
            'Ya no quedan franjas disponibles para hoy (se requieren al menos 30 minutos de margen). Elige otro día para tu reserva.';
          timeHint.classList.add('is-warning');
        }
        return;
      }

      fields.time.disabled = false;
      placeholder.textContent = 'Selecciona una hora';
      fields.time.appendChild(placeholder);

      slots.forEach((slot) => {
        const option = document.createElement('option');
        option.value = slot.value;
        option.textContent = slot.label;
        fields.time.appendChild(option);
      });

      fields.time.value = slots.some((slot) => slot.value === previous) ? previous : '';

      if (timeHint) {
        timeHint.textContent = isToday
          ? `Horario de hoy: ${formatMinutes(entry.open)} – ${formatMinutes(entry.close)} · mínimo 30 min de margen`
          : `Horario del día: ${formatMinutes(entry.open)} – ${formatMinutes(entry.close)}`;
        timeHint.classList.remove('is-warning');
      }
    };

    /* --- Validaciones (devuelven el mensaje de error o cadena vacía) --- */
    const validateName = () => {
      const value = fields.name.value.trim();
      if (!value) return 'Escribe tu nombre completo.';
      if (value.length < 2) return 'El nombre debe tener al menos 2 caracteres.';
      if (value.length > 80) return 'El nombre no puede superar los 80 caracteres.';
      return '';
    };

    const validateEmail = () => {
      const value = fields.email.value.trim();
      if (!value) return 'Escribe tu correo electrónico.';
      if (value.length > 120) return 'El correo no puede superar los 120 caracteres.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return 'Ingresa un correo válido, por ejemplo nombre@correo.com.';
      }
      return '';
    };

    const validatePhone = () => {
      const value = fields.phone.value.trim();
      if (!value) return 'Escribe tu teléfono o WhatsApp.';
      const digits = value.replace(/\D/g, '');
      if (!/^[+\d\s().-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
        return 'Ingresa un teléfono válido: entre 7 y 15 dígitos, con + y espacios si lo necesitas.';
      }
      return '';
    };

    const validateDate = () => {
      if (!fields.date.value) return 'Elige la fecha de tu visita.';
      const { date, entry } = getScheduleForDate();
      if (!date) return 'Elige una fecha válida.';
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (date < today) return 'La fecha no puede ser anterior a hoy.';
      if (!entry || entry.open == null) return 'Los lunes permanecemos cerrados. Elige otro día.';
      if (isSameLocalDay(date, now) && buildTimeSlots(date).length === 0) {
        return 'Ya no quedan horas disponibles para hoy. Elige otro día.';
      }
      return '';
    };

    const validateTime = () => {
      // Si la fecha falta o no es válida, el campo de fecha ya muestra el error.
      if (validateDate() || fields.time.disabled) return '';
      const value = fields.time.value;
      if (!value) return 'Selecciona una hora disponible.';
      const { date } = getScheduleForDate();
      const slots = buildTimeSlots(date);
      if (!slots.some((slot) => slot.value === value)) {
        return 'Esa hora ya no está disponible para el día elegido.';
      }
      return '';
    };

    const validateParty = () => {
      const raw = fields.party.value;
      const people = Number(raw);
      if (!raw || !Number.isInteger(people) || people < 1 || people > 10) {
        return 'Elige entre 1 y 10 personas. Para grupos mayores, escríbenos por WhatsApp.';
      }
      return '';
    };

    const validateNotes = () => {
      if (fields.notes.value.length > notesMax) {
        return `Las notas no pueden superar los ${notesMax} caracteres.`;
      }
      return '';
    };

    const validators = {
      name: validateName,
      email: validateEmail,
      phone: validatePhone,
      date: validateDate,
      time: validateTime,
      party: validateParty,
      notes: validateNotes
    };

    const setFieldError = (key, message) => {
      const control = fields[key];
      const error = errors[key];
      if (!control || !error) return;

      if (message) {
        error.textContent = message;
        error.hidden = false;
        control.setAttribute('aria-invalid', 'true');
      } else {
        error.textContent = '';
        error.hidden = true;
        control.removeAttribute('aria-invalid');
      }
    };

    const validateField = (key) => {
      const message = validators[key] ? validators[key]() : '';
      setFieldError(key, message);
      return !message;
    };

    const updateNotesCounter = () => {
      if (!notesCount) return;
      notesCount.textContent = `${fields.notes.value.length} / ${notesMax}`;
    };

    /* --- Indicador de abierto / cerrado y fila del día actual --- */
    const statusEl = document.getElementById('reserve-status');
    const statusText = document.getElementById('reserve-status-text');
    const hoursRows = Array.from(section.querySelectorAll('.reserve-hours__row[data-days]'));

    const getStatusInfo = (now) => {
      const day = now.getDay();
      const minutes = now.getHours() * 60 + now.getMinutes();
      const today = RESTAURANT_SCHEDULE[day];

      if (today && today.open != null && minutes >= today.open && minutes < today.close) {
        return { open: true, text: `Abierto ahora · hasta las ${formatMinutes(today.close)}` };
      }

      if (today && today.open != null && minutes < today.open) {
        return { open: false, text: `Cerrado · abre hoy a las ${formatMinutes(today.open)}` };
      }

      // Próximo día con atención (el lunes permanece cerrado).
      for (let offset = 1; offset <= 7; offset += 1) {
        const next = RESTAURANT_SCHEDULE[(day + offset) % 7];
        if (next && next.open != null) {
          const when = offset === 1 ? 'mañana' : `el ${next.label.toLowerCase()}`;
          return { open: false, text: `Cerrado · abre ${when} a las ${formatMinutes(next.open)}` };
        }
      }
      return { open: false, text: 'Cerrado' };
    };

    const updateOpenStatus = () => {
      const todayKey = String(new Date().getDay());
      hoursRows.forEach((row) => {
        const isToday = (row.dataset.days || '').split(',').includes(todayKey);
        row.classList.toggle('is-today', isToday);
        const term = row.querySelector('dt');
        if (!term) return;
        if (isToday) term.setAttribute('aria-current', 'date');
        else term.removeAttribute('aria-current');
      });

      if (!statusEl || !statusText) return;
      const info = getStatusInfo(new Date());
      statusEl.dataset.state = info.open ? 'open' : 'closed';
      statusText.textContent = info.text;
    };

    /* --- Confirmación simulada --- */
    const generateReference = () => {
      let code = '';
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const values = new Uint32Array(4);
        window.crypto.getRandomValues(values);
        code = Array.from(
          values,
          (value) => REFERENCE_ALPHABET[value % REFERENCE_ALPHABET.length]
        ).join('');
      } else {
        for (let i = 0; i < 4; i += 1) {
          code += REFERENCE_ALPHABET[Math.floor(Math.random() * REFERENCE_ALPHABET.length)];
        }
      }
      return `BRU-${code}`;
    };

    const buildSummaryText = (reference, rows) => {
      const lines = ['Reserva simulada — Bruma Cocina', `Referencia: ${reference}`];
      rows.forEach(([label, value]) => {
        lines.push(`${label}: ${value.replace(/\s*\n\s*/g, ' ')}`);
      });
      lines.push(`Dirección: ${RESTAURANT_ADDRESS}`);
      lines.push('Aviso: demostración sin envío a ningún servidor.');
      return lines.join('\n');
    };

    const showSuccess = () => {
      const date = parseDateInput(fields.date.value);
      const selectedTime = fields.time.options[fields.time.selectedIndex];
      const people = Number(fields.party.value);
      const notes = fields.notes.value.trim();
      const reference = generateReference();

      const rows = [
        ['Nombre', fields.name.value.trim()],
        ['Correo', fields.email.value.trim()],
        ['Teléfono / WhatsApp', fields.phone.value.trim()],
        ['Fecha', date ? formatLongDate(date) : ''],
        ['Hora', selectedTime ? selectedTime.textContent : ''],
        ['Personas', `${people} ${people === 1 ? 'persona' : 'personas'}`],
        ['Ocasión', OCCASION_LABELS[fields.occasion.value] || 'Ninguna']
      ];
      if (notes) rows.push(['Notas', notes]);

      // Todos los datos se insertan con textContent: nunca se interpretan como HTML.
      const fragment = document.createDocumentFragment();
      rows.forEach(([label, value]) => {
        const row = document.createElement('div');
        row.className = 'reserve-success__row';

        const term = document.createElement('dt');
        term.textContent = label;

        const detail = document.createElement('dd');
        detail.textContent = value;

        row.append(term, detail);
        fragment.appendChild(row);
      });

      successList.replaceChildren(fragment);
      if (successCode) successCode.textContent = reference;
      lastSummary = buildSummaryText(reference, rows);

      form.hidden = true;
      success.hidden = false;
      success.focus();
    };

    /* --- Eventos --- */
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      // Honeypot: si un bot completa el campo oculto, se ignora el envío en silencio.
      if (fields.website.value.trim() !== '') {
        return;
      }

      if (fields.date.value) {
        populateTimeOptions();
      }

      let firstInvalid = null;
      FIELD_ORDER.forEach((key) => {
        const valid = validateField(key);
        if (!valid && !firstInvalid && !fields[key].disabled) {
          firstInvalid = fields[key];
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      showSuccess();
    });

    const handleDateChange = () => {
      if (fields.date.value === lastDateValue) return;
      lastDateValue = fields.date.value;
      populateTimeOptions();
      validateField('date');
      if (fields.time.disabled) {
        setFieldError('time', '');
      } else {
        validateField('time');
      }
    };

    fields.date.addEventListener('input', handleDateChange);
    fields.date.addEventListener('change', handleDateChange);
    fields.date.addEventListener('focus', setDateFloor);

    ['name', 'email', 'phone'].forEach((key) => {
      fields[key].addEventListener('input', () => validateField(key));
      fields[key].addEventListener('blur', () => validateField(key));
    });

    fields.time.addEventListener('change', () => validateField('time'));
    fields.party.addEventListener('change', () => validateField('party'));

    fields.notes.addEventListener('input', () => {
      updateNotesCounter();
      validateField('notes');
    });
    fields.notes.addEventListener('blur', () => validateField('notes'));

    copyButton.addEventListener('click', () => {
      if (!lastSummary) return;
      copyWithToast(lastSummary, 'Resumen de la reserva copiado al portapapeles.');
    });

    const copyAddressButton = document.getElementById('copy-address');
    if (copyAddressButton) {
      copyAddressButton.addEventListener('click', () => {
        copyWithToast(RESTAURANT_ADDRESS, 'Dirección copiada al portapapeles.');
      });
    }

    againButton.addEventListener('click', () => {
      form.reset();
      lastDateValue = '';
      lastSummary = '';

      FIELD_ORDER.forEach((key) => setFieldError(key, ''));
      updateNotesCounter();
      setDateFloor();
      populateTimeOptions();

      successList.replaceChildren();
      if (successCode) successCode.textContent = 'BRU-XXXX';
      success.hidden = true;
      form.hidden = false;
      fields.name.focus();
    });

    // Estado inicial
    setDateFloor();
    updateNotesCounter();
    populateTimeOptions();
    updateOpenStatus();
    window.setInterval(updateOpenStatus, 30000);
  };

  /* ------------------------------------------------------------------------
     WhatsApp simulado: botón flotante y panel con vista previa del mensaje
     ------------------------------------------------------------------------ */
  const initWhatsApp = () => {
    const widget = document.getElementById('whatsapp-widget');
    const popover = document.getElementById('whatsapp-popover');
    const closeButton = document.getElementById('whatsapp-close');
    const copyButton = document.getElementById('whatsapp-copy');
    const dismissButton = document.getElementById('whatsapp-dismiss');
    const messageEl = document.getElementById('whatsapp-message');

    if (!widget || !popover || !closeButton || !copyButton || !dismissButton) return;

    const triggers = Array.from(document.querySelectorAll('[data-open-whatsapp]'));
    if (!triggers.length) return;

    const fallbackMessage =
      '¡Hola, Bruma Cocina! Quisiera hacer una consulta sobre una reserva. ¿Me ayudan, por favor?';
    const message =
      messageEl && messageEl.textContent.trim() ? messageEl.textContent.trim() : fallbackMessage;
    if (messageEl) messageEl.textContent = message;

    let isOpen = false;
    let lastTrigger = null;
    let openFrame = null;

    const setExpanded = (expanded) => {
      triggers.forEach((trigger) => {
        trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      });
    };

    const getFocusable = () =>
      Array.from(
        popover.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.getClientRects().length > 0);

    const openPopover = (trigger) => {
      if (isOpen) return;
      isOpen = true;
      lastTrigger = trigger || triggers[0];

      popover.removeAttribute('inert');
      popover.setAttribute('aria-hidden', 'false');
      popover.classList.add('is-open');
      document.body.classList.add('whatsapp-open');
      setExpanded(true);

      window.cancelAnimationFrame(openFrame);
      openFrame = window.requestAnimationFrame(() => {
        if (isOpen) closeButton.focus({ preventScroll: true });
      });
    };

    const closePopover = ({ returnFocus = true } = {}) => {
      if (!isOpen) return;
      isOpen = false;

      window.cancelAnimationFrame(openFrame);
      popover.classList.remove('is-open');
      popover.setAttribute('aria-hidden', 'true');
      popover.setAttribute('inert', '');
      document.body.classList.remove('whatsapp-open');
      setExpanded(false);

      const target = lastTrigger && lastTrigger.isConnected ? lastTrigger : triggers[0];
      if (returnFocus && target) {
        target.focus({ preventScroll: true });
      }
      lastTrigger = null;
    };

    // Los modales, el visor y el menú móvil cierran el panel sin devolver el foco.
    dismissWhatsApp = () => closePopover({ returnFocus: false });

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        if (isOpen) {
          closePopover({ returnFocus: false });
          trigger.focus({ preventScroll: true });
        } else {
          openPopover(trigger);
        }
      });
    });

    closeButton.addEventListener('click', () => closePopover());
    dismissButton.addEventListener('click', () => closePopover());

    copyButton.addEventListener('click', () => {
      copyWithToast(message, 'Mensaje de WhatsApp copiado al portapapeles.');
    });

    // Clic fuera del widget: cierra sin robar el foco al elemento pulsado.
    document.addEventListener(
      'pointerdown',
      (event) => {
        const target = event.target;
        if (
          !isOpen ||
          widget.contains(target) ||
          (target instanceof Element && target.closest('[data-open-whatsapp]'))
        ) {
          return;
        }
        closePopover({ returnFocus: false });
      },
      true
    );

    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closePopover();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        closeButton.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !popover.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !popover.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    });
  };

  initHeaderScroll();
  initMobileMenu();
  initSocialLinks();
  initTodayHours();
  initCurrentYear();
  initScrollSpy();
  initScrollReveal();
  initMenu();
  initDishModal();
  initGallery();
  initReserve();
  initWhatsApp();
})();
