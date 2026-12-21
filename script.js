/* Navigation */
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const navLinks = [...document.querySelectorAll('.nav-link')];
const mobileLayout = window.matchMedia('(max-width: 900px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.classList.add('js');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
  navigation.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  if (isOpen) {
    closeMenu();
  } else {
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation menu');
    navigation.classList.add('is-open');
  }
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) closeMenu();
});
mobileLayout.addEventListener('change', closeMenu);

// Track the most recent section in the main navigation.
const navSections = navLinks.map((link) => document.querySelector(link.getAttribute('href')));
let scrollPending = false;
function updateNavigation() {
  const marker = window.scrollY + document.querySelector('.site-header').offsetHeight + 100;
  let current = 0;
  navSections.forEach((section, index) => {
    if (section.offsetTop <= marker) current = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = navLinks.length - 1;
  }
  navLinks.forEach((link, index) => {
    link.classList.toggle('active', index === current);
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollPending = false;
}
window.addEventListener('scroll', () => {
  if (!scrollPending) {
    scrollPending = true;
    window.requestAnimationFrame(updateNavigation);
  }
}, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

/* Gentle, one-time section reveals */
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.section > .wrap').forEach((section) => {
    section.classList.add('reveal-ready');
    revealObserver.observe(section);
  });
}

/* Contact form */
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const fields = [...form.querySelectorAll('input, textarea')];
form.querySelector('button[type="submit"]').disabled = false;

function validateField(field) {
  const error = document.querySelector('#' + field.id + '-error');
  let message = '';
  if (!field.value.trim()) {
    message = 'Please enter ' + (field.id === 'email' ? 'your email address' : 'a ' + field.id) + '.';
  } else if (field.type === 'email' && !field.validity.valid) {
    message = 'Please enter a valid email address.';
  }
  error.textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !message;
}

fields.forEach((field) => {
  field.addEventListener('blur', () => validateField(field));
  field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) validateField(field);
    status.textContent = '';
  });
});

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    const subject = document.querySelector('#subject');
    subject.value = 'Inquiry: ' + link.dataset.service;
    validateField(subject);
    status.textContent = '';
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const invalid = fields.filter((field) => !validateField(field));
  if (invalid.length) {
    status.textContent = 'Please correct the highlighted fields.';
    invalid[0].focus();
    return;
  }
  const data = new FormData(form);
  const body = 'Name: ' + data.get('name').trim() + '\nEmail: ' + data.get('email').trim() +
    '\n\n' + data.get('message').trim();
  const draft = 'mailto:p.resivarmanofficial@gmail.com?subject=' +
    encodeURIComponent(data.get('subject').trim()) + '&body=' + encodeURIComponent(body);
  status.textContent = 'Your email draft is ready. Send it from your email app. If no app opens, use the email link on this page.';
  window.location.href = draft;
});

document.querySelector('#year').textContent = new Date().getFullYear();
