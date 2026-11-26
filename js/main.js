/**
 * PROXMOX VE ENTERPRISE DOCUMENTATION SYSTEM — JAVASCRIPT CORE
 * Funcionalidades: Control de Tema (Dark/Light), Lightbox de Capturas,
 * Copiado al Portapapeles, ScrollSpy, Barra de Progreso y Menú Responsive.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initLightbox();
  initCodeCopy();
  initScrollSpyAndProgress();
  initMermaid();
});

/* --------------------------------------------------------------------------
   1. Control de Tema (Oscuro / Claro) con Persistencia
   -------------------------------------------------------------------------- */
function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const storedTheme = localStorage.getItem('pve-docs-theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  
  // Determinar tema inicial
  let activeTheme = storedTheme ? storedTheme : (prefersLight ? 'light' : 'dark');
  applyTheme(activeTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(newTheme);
      localStorage.setItem('pve-docs-theme', newTheme);
      
      // Re-render Mermaid si está presente
      if (typeof mermaid !== 'undefined') {
        setTimeout(() => {
          mermaid.initialize({
            startOnLoad: false,
            theme: newTheme === 'light' ? 'default' : 'dark',
            securityLevel: 'loose'
          });
          location.reload();
        }, 100);
      }
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;
  
  if (theme === 'light') {
    themeToggle.innerHTML = `
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
      </svg>`;
    themeToggle.setAttribute('title', 'Cambiar a modo oscuro');
    themeToggle.setAttribute('aria-label', 'Cambiar a modo oscuro');
  } else {
    themeToggle.innerHTML = `
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>`;
    themeToggle.setAttribute('title', 'Cambiar a modo claro');
    themeToggle.setAttribute('aria-label', 'Cambiar a modo claro');
  }
}

/* --------------------------------------------------------------------------
   2. Menú de Navegación Responsive Móvil
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        navLinks.classList.remove('open');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   3. Modal Lightbox para Inspección de Capturas
   -------------------------------------------------------------------------- */
function initLightbox() {
  // Crear el elemento modal si no existe en el DOM
  let lightbox = document.getElementById('lightboxModal');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.id = 'lightboxModal';
    lightbox.className = 'lightbox-modal';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <button class="lightbox-close-btn" id="lightboxClose" aria-label="Cerrar vista">&times;</button>
      <div class="lightbox-content-box">
        <img class="lightbox-img" id="lightboxImage" src="" alt="">
        <div class="lightbox-caption-text" id="lightboxCaption"></div>
      </div>
    `;
    document.body.appendChild(lightbox);
  }

  const lightboxImg = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content-box')) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  // Vincular todas las figuras con imágenes clickeables
  const imgContainers = document.querySelectorAll('.figure-img-container, .zoomable-img');
  imgContainers.forEach((container) => {
    container.addEventListener('click', () => {
      const img = container.tagName === 'IMG' ? container : container.querySelector('img');
      if (!img) return;

      const figure = container.closest('figure');
      const captionEl = figure ? figure.querySelector('.figure-caption span, figcaption') : null;
      const captionText = captionEl ? captionEl.textContent : (img.getAttribute('alt') || '');

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || 'Captura de evidencia Proxmox';
      lightboxCaption.textContent = captionText;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
}

/* --------------------------------------------------------------------------
   4. Botones de Copiado de Comandos CLI
   -------------------------------------------------------------------------- */
function initCodeCopy() {
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const wrapper = btn.closest('.code-block-wrapper');
      if (!wrapper) return;
      const codeElement = wrapper.querySelector('code');
      if (!codeElement) return;

      const codeText = codeElement.innerText.trim();
      try {
        await navigator.clipboard.writeText(codeText);
        const originalHtml = btn.innerHTML;
        btn.innerHTML = `
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg> ¡Copiado!`;
        btn.style.background = 'var(--pve-emerald)';
        btn.style.color = '#ffffff';

        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.style.background = '';
          btn.style.color = '';
        }, 2000);
      } catch (err) {
        console.error('Error al copiar:', err);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. ScrollSpy y Barra de Progreso de Lectura
   -------------------------------------------------------------------------- */
function initScrollSpyAndProgress() {
  const progressBar = document.getElementById('progressBar');
  const progressPercent = document.getElementById('progressPercent');
  const navLinks = document.querySelectorAll('.sidebar-nav-item a');
  const sections = [];

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        sections.push({ id: href, element: target, link: link.parentElement });
      }
    }
  });

  const onScroll = () => {
    // 1. Barra de progreso
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min(Math.round((scrollTop / scrollHeight) * 100), 100) : 0;
    
    if (progressBar) progressBar.style.width = `${progress}%`;
    if (progressPercent) progressPercent.textContent = `${progress}%`;

    // 2. ScrollSpy
    const scrollPosition = scrollTop + 120; // Offset para el header
    let currentSection = null;

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const top = sec.element.offsetTop;
      const height = sec.element.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSection = sec;
        break;
      }
    }

    if (currentSection) {
      sections.forEach((sec) => sec.link.classList.remove('active'));
      currentSection.link.classList.add('active');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------------
   6. Inicializador de Diagramas Mermaid
   -------------------------------------------------------------------------- */
function initMermaid() {
  if (typeof mermaid === 'undefined') return;
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

  mermaid.initialize({
    startOnLoad: true,
    theme: currentTheme === 'light' ? 'default' : 'dark',
    securityLevel: 'loose',
    themeVariables: {
      primaryColor: '#e57000',
      primaryTextColor: '#ffffff',
      primaryBorderColor: '#ff851b',
      lineColor: '#06b6d4',
      secondaryColor: '#1e293b',
      tertiaryColor: '#111827'
    }
  });
}
