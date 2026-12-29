// Secure contact form: client-side validation (UX only; the server re-validates everything).
(() => {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;

    const site = typeof SITE !== 'undefined' ? SITE : {};
    const LIMITS = { nameMin: 2, nameMax: 80, emailMax: 254, messageMin: 20, messageMax: 2000 };
    const CATEGORIES = ['website-project', 'security-audit', 'job-consulting', 'collaboration', 'general'];
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const fields = {
        name: form.querySelector('#cf-name'),
        email: form.querySelector('#cf-email'),
        category: form.querySelector('#cf-category'),
        message: form.querySelector('#cf-message'),
    };
    const honeypot = form.querySelector('#cf-website');
    const submitBtn = form.querySelector('[data-submit]');
    const submitLabel = form.querySelector('[data-submit-label]');
    const statusBox = form.querySelector('[data-form-status]');
    const counter = form.querySelector('[data-char-count]');
    const turnstileBox = form.querySelector('[data-turnstile]');

    let turnstileToken = '';
    let widgetId = null;
    let submitting = false;

    // ---- Direct contact links ----
    const wa = document.querySelector('[data-whatsapp-link]');
    if (wa && site.whatsapp) {
        wa.href = 'https://wa.me/' + site.whatsapp + '?text=' + encodeURIComponent('مرحباً أحمد، شفت البورتفوليو بتاعك وعايز أتكلم معاك.');
        wa.hidden = false;
    }
    const mail = document.querySelector('[data-email-link]');
    if (mail && site.email) {
        mail.href = 'mailto:' + site.email;
        mail.textContent = site.email;
        mail.hidden = false;
    }

    // ---- Validation ----
    const rules = {
        name(v) {
            const s = v.trim();
            if (!s) return 'اكتب اسمك.';
            if (s.length < LIMITS.nameMin) return `الاسم لازم يكون ${LIMITS.nameMin} حروف على الأقل.`;
            if (s.length > LIMITS.nameMax) return `الاسم لازم ميزيدش عن ${LIMITS.nameMax} حرف.`;
            return '';
        },
        email(v) {
            const s = v.trim();
            if (!s) return 'اكتب بريدك الإلكتروني.';
            if (s.length > LIMITS.emailMax || !EMAIL_RE.test(s)) return 'صيغة البريد الإلكتروني غير صحيحة.';
            return '';
        },
        category(v) {
            return CATEGORIES.includes(v) ? '' : 'اختار نوع التواصل.';
        },
        message(v) {
            const s = v.trim();
            if (!s) return 'اكتب رسالتك.';
            if (s.length < LIMITS.messageMin) return `الرسالة قصيرة. اكتب ${LIMITS.messageMin} حرف على الأقل.`;
            if (s.length > LIMITS.messageMax) return `الرسالة لازم متزيدش عن ${LIMITS.messageMax} حرف.`;
            return '';
        },
    };

    function showError(key, message) {
        const input = fields[key];
        const box = form.querySelector(`#cf-${key}-error`);
        input.setAttribute('aria-invalid', message ? 'true' : 'false');
        box.textContent = message;
        box.hidden = !message;
    }

    function validateField(key) {
        const msg = rules[key](fields[key].value);
        showError(key, msg);
        return !msg;
    }

    function validateAll() {
        let firstInvalid = null;
        for (const key of Object.keys(fields)) {
            if (!validateField(key) && !firstInvalid) firstInvalid = fields[key];
        }
        if (firstInvalid) firstInvalid.focus();
        return !firstInvalid;
    }

    for (const key of Object.keys(fields)) {
        fields[key].addEventListener('blur', () => { if (fields[key].value) validateField(key); });
        fields[key].addEventListener('input', () => {
            if (fields[key].getAttribute('aria-invalid') === 'true') validateField(key);
        });
    }
    fields.category.addEventListener('change', () => validateField('category'));

    function updateCounter() {
        const len = fields.message.value.length;
        counter.textContent = String(len);
        counter.parentElement.classList.toggle('near-limit', len > LIMITS.messageMax * 0.9);
    }
    fields.message.addEventListener('input', updateCounter);
    updateCounter();

    // ---- States ----
    function setStatus(type, message) {
        statusBox.className = 'form-status is-' + type;
        statusBox.textContent = message;
        statusBox.hidden = !message;
    }

    function setLoading(on) {
        submitting = on;
        submitBtn.disabled = on;
        submitBtn.classList.toggle('is-loading', on);
        form.setAttribute('aria-busy', on ? 'true' : 'false');
        submitLabel.textContent = on ? 'جارٍ الإرسال…' : 'إرسال الرسالة';
    }

    function setFormDisabled(message) {
        for (const el of form.querySelectorAll('input, select, textarea, button')) el.disabled = true;
        setStatus('info', message);
    }

    // ---- Turnstile (anti-bot) ----
    if (!site.turnstileSiteKey) {
        setFormDisabled('الفورم هيتفعّل قريب. لحد كده كلمني على واتساب من الزرار اللي جنبك.');
        return;
    }

    window.onTurnstileLoad = () => {
        widgetId = window.turnstile.render(turnstileBox, {
            sitekey: site.turnstileSiteKey,
            theme: 'dark',
            language: 'ar',
            callback: token => { turnstileToken = token; },
            'expired-callback': () => { turnstileToken = ''; },
            'error-callback': () => { turnstileToken = ''; },
        });
    };
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    function resetTurnstile() {
        turnstileToken = '';
        if (window.turnstile && widgetId !== null) window.turnstile.reset(widgetId);
    }

    // ---- Submit ----
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submitting) return; // no duplicate submissions

        setStatus('', '');
        if (!validateAll()) {
            setStatus('error', 'في حقول محتاجة تتصلح. راجع الرسايل اللي تحت كل حقل.');
            return;
        }
        if (!turnstileToken) {
            setStatus('error', 'استنى ثانية لحد ما التحقق الأمني يخلص، وبعدين دوس إرسال.');
            return;
        }

        setLoading(true);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fields.name.value,
                    email: fields.email.value,
                    category: fields.category.value,
                    message: fields.message.value,
                    website: honeypot.value,
                    turnstileToken,
                }),
                signal: controller.signal,
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
                form.reset();
                updateCounter();
                for (const key of Object.keys(fields)) showError(key, '');
                setStatus('success', data.message || 'تم إرسال رسالتك بنجاح.');
            } else {
                // Keep what the visitor typed so they can retry.
                setStatus('error', data.message || 'حصلت مشكلة مؤقتة. حاول تاني بعد شوية.');
            }
        } catch {
            setStatus('error', 'مفيش اتصال بالسيرفر. اتأكد من النت وحاول تاني، أو كلمني على واتساب.');
        } finally {
            clearTimeout(timer);
            setLoading(false);
            resetTurnstile(); // tokens are single-use
        }
    });
})();
