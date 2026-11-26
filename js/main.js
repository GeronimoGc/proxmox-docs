/**
 * GUÍA FÁCIL DE PROXMOX VE — JAVASCRIPT
 * Control de tema claro/oscuro, visor de imágenes (zoom/lightbox),
 * copiado de comandos y menú móvil.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initLightbox();
  initSidebarActive();
});

/* --------------------------------------------------------------------------
   1. Control de Tema Claro / Oscuro con Guardado en localStorage
   -------------------------------------------------------------------------- */
function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('pve-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Por defecto preferimos modo oscuro moderno
  const defaultTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'dark');
  applyTheme(defaultTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const target = current === 'dark' ? 'light' : 'dark';
      applyTheme(target);
      localStorage.setItem('pve-theme', target);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  const icon = themeToggle.querySelector('.theme-icon') || themeToggle;
  if (theme === 'light') {
    icon.textContent = '🌙';
    themeToggle.setAttribute('title', 'Cambiar a modo oscuro');
  } else {
    icon.textContent = '☀️';
    themeToggle.setAttribute('title', 'Cambiar a modo claro');
  }
}

/* --------------------------------------------------------------------------
   2. Menú Responsive para Móviles
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');

  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileBtn.contains(e.target)) {
        navMenu.classList.remove('active');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   3. Visor de Fotos Ampliadas (Lightbox)
   -------------------------------------------------------------------------- */
function initLightbox() {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImg');
  const modalCaption = document.getElementById('modalCaption');
  const modalClose = document.getElementById('modalClose');

  if (!modal || !modalImg) return;

  // Buscar todas las imágenes con clase zoomable-image
  const images = document.querySelectorAll('.zoomable-image');
  images.forEach((img) => {
    img.addEventListener('click', () => {
      modal.style.display = 'flex';
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      
      const caption = img.nextElementSibling;
      modalCaption.textContent = caption ? caption.textContent.replace('📸 ', '') : img.alt;
      document.body.style.overflow = 'hidden';
    });
  });

  const closeModal = () => {
    modal.style.display = 'none';
    modalImg.src = '';
    document.body.style.overflow = '';
  };

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   4. Función Global de Copiar Código
   -------------------------------------------------------------------------- */
window.copyCode = function(elementId, btnElement) {
  const codeEl = document.getElementById(elementId);
  if (!codeEl) return;

  const text = codeEl.innerText.trim();
  navigator.clipboard.writeText(text).then(() => {
    const originalText = btnElement.innerText;
    btnElement.innerText = '¡Copiado!';
    btnElement.classList.add('copied');

    setTimeout(() => {
      btnElement.innerText = originalText;
      btnElement.classList.remove('copied');
    }, 2000);
  }).catch((err) => {
    console.error('Error al copiar:', err);
  });
};

/* --------------------------------------------------------------------------
   5. Resaltar Sección Activa en Barra Lateral al Hacer Scroll
   -------------------------------------------------------------------------- */
function initSidebarActive() {
  const links = document.querySelectorAll('.sidebar-link');
  if (!links.length) return;

  const sections = [];
  links.forEach((link) => {
    const targetId = link.getAttribute('href');
    if (targetId && targetId.startsWith('#')) {
      const section = document.querySelector(targetId);
      if (section) {
        sections.push({ link, section });
      }
    }
  });

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 140;
    for (let i = sections.length - 1; i >= 0; i--) {
      if (scrollPos >= sections[i].section.offsetTop) {
        links.forEach(l => l.classList.remove('active'));
        sections[i].link.classList.add('active');
        break;
      }
    }
  }, { passive: true });
}
