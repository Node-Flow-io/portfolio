// 1. قائمة الموبايل: تفتح وتقفل بالزرار
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.getElementById('nav-links');
if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        navLinks.classList.toggle('open', !open);
    });
}

// 2. نزول ناعم للروابط الداخلية (مع حماية من href="#" الفاضي)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        const id = anchor.getAttribute('href');
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    });
});

// 3. سنة الحقوق تتحدث لوحدها
document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
});

// 4. روابط التواصل من config.js (اللي قيمته فاضية مش بيظهر)
const site = typeof SITE !== 'undefined' ? SITE : {};
const contacts = [
    ['email', 'الإيميل', v => 'mailto:' + v],
    ['whatsapp', 'واتساب', v => 'https://wa.me/' + v],
    ['linkedin', 'LinkedIn', v => v],
    ['github', 'GitHub', v => v],
    ['mostaql', 'مستقل', v => v],
    ['upwork', 'Upwork', v => v],
].filter(([key]) => site[key]);

document.querySelectorAll('[data-contact-links]').forEach(box => {
    contacts.forEach(([key, label, href]) => {
        const a = document.createElement('a');
        a.href = href(site[key]);
        a.textContent = label;
        if (key !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
        box.appendChild(a);
    });
});

// 5. فورم التواصل: يجهّز رسالة واتساب بالتفاصيل
const form = document.querySelector('[data-contact-form]');
if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (!site.whatsapp) {
            form.querySelector('[data-form-note]').hidden = false;
            return;
        }
        const d = new FormData(form);
        const text = `مرحباً، أنا ${d.get('name')}\nنوع الموقع: ${d.get('type')}\n\n${d.get('message')}`;
        window.open('https://wa.me/' + site.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
}
