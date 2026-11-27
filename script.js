// Mobile menu
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

// Highlight the link of the section currently on screen
const links = document.querySelectorAll('.menu a');
const sections = document.querySelectorAll('section[id]');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      let id = entry.target.id;
      if (id === 'philosophy') id = 'studio';
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => observer.observe(s));

// Scroll reveal (all elements with .reveal, including service cards)
const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("show");
    } else {
      entry.target.classList.remove("show");
    }
  });
}, {
  threshold: 0.15
});

revealElements.forEach(element => {
  revealObserver.observe(element);
});

// ===== Project gallery =====
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCap = document.getElementById('lbCap');
const lbThumbs = document.getElementById('lbThumbs');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

let galleryImages = [];
let galleryTitle = '';
let currentIndex = 0;
let lastFocused = null;

function showImage(index) {
  currentIndex = (index + galleryImages.length) % galleryImages.length;

  lbImg.classList.add('fade');
  setTimeout(() => {
    lbImg.src = galleryImages[currentIndex];
    lbImg.alt = galleryTitle + ' - photo ' + (currentIndex + 1);
    lbImg.classList.remove('fade');
  }, 150);

  lbCap.textContent = galleryTitle + '  ·  ' + (currentIndex + 1) + ' / ' + galleryImages.length;

  lbThumbs.querySelectorAll('button').forEach((btn, i) => {
    btn.classList.toggle('active', i === currentIndex);
    if (i === currentIndex) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  // Preload the next and previous photos
  [currentIndex + 1, currentIndex - 1].forEach(i => {
    const preload = new Image();
    preload.src = galleryImages[(i + galleryImages.length) % galleryImages.length];
  });
}

function openGallery(folder, count, title) {
  galleryTitle = title;
  galleryImages = Array.from({ length: count }, (_, i) => 'images/' + folder + '/' + (i + 1) + '.png');

  lbThumbs.innerHTML = '';
  galleryImages.forEach((src, i) => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Photo ' + (i + 1));
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.addEventListener('click', () => showImage(i));
    lbThumbs.appendChild(btn);
  });

  lastFocused = document.activeElement;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  showImage(0);
  lbClose.focus();
}

function closeGallery() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

document.querySelectorAll('.project').forEach(card => {
  const open = () => openGallery(card.dataset.folder, Number(card.dataset.count), card.dataset.title);
  card.addEventListener('click', open);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });
});

lbClose.addEventListener('click', closeGallery);
lbPrev.addEventListener('click', () => showImage(currentIndex - 1));
lbNext.addEventListener('click', () => showImage(currentIndex + 1));

// Click on the dark background closes the gallery
lightbox.addEventListener('click', e => {
  if (e.target === lightbox || e.target.classList.contains('lb-main')) closeGallery();
});

// Keyboard: Esc closes, arrows navigate
document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeGallery();
  if (e.key === 'ArrowRight') showImage(currentIndex + 1);
  if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
});

// Swipe on mobile
let touchStartX = 0;
lightbox.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', e => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 50) showImage(currentIndex + (diff < 0 ? 1 : -1));
}, { passive: true });