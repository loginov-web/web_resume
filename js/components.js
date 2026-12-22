window.componentsLoaded = false;

async function loadComponents() {
    const basePath = document.body.dataset.basePath || '';
    const slots = document.querySelectorAll('[data-component]');

    for (const slot of slots) {
        const name = slot.dataset.component;
        const maskId = slot.dataset.maskId || 'cat-cutout';
        const suffix = slot.dataset.suffix || '';
        try {
            const res = await fetch(`${basePath}components/${name}.html`);
            if (!res.ok) continue;

            let html = await res.text();
            html = html.replaceAll('{{MASK_ID}}', maskId);
            html = html.replaceAll('{{SUFFIX}}', suffix);
            if (basePath) {
                html = html.replace(/href="(?!https?:\/\/|mailto:|tel:|#)([^"]+)"/g, `href="${basePath}$1"`);
            }

            slot.outerHTML = html;
        } catch (err) {
            console.error(`Ошибка загрузки компонента ${name}:`, err);
        }
    }

    if (document.querySelector('[data-component]')) {
        await loadComponents();
        return;
    }

    setActiveNavLink();
    window.componentsLoaded = true;
    document.dispatchEvent(new Event('components:loaded'));
}

function setActiveNavLink() {
    const currentPath = window.location.pathname.replace(/\/index\.html$/, '/');
    document.querySelectorAll('.nav-links a').forEach(link => {
        const linkUrl = new URL(link.getAttribute('href'), window.location.href);
        const linkPath = linkUrl.pathname.replace(/\/index\.html$/, '/');
        if (linkPath === currentPath) {
            link.closest('.nav-item')?.classList.add('active');
            link.closest('.dropdown')?.classList.add('active');
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadComponents);
} else {
    loadComponents();
}

document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy-email]");
    if (!btn) return;

    const email = btn.dataset.copyEmail;
    const label = btn.querySelector("span");
    if (!email || !label) return;

    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(email);
            copied = true;
        } catch (err) {
            copied = false;
        }
    }

    if (!copied) {
        const tempInput = document.createElement("textarea");
        tempInput.value = email;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "fixed";
        tempInput.style.left = "-9999px";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();
        copied = document.execCommand("copy");
        document.body.removeChild(tempInput);
    }

    if (copied) {
        btn.blur();
        label.textContent = "Почта скопирована!";
        setTimeout(() => {
            label.textContent = email;
        }, 2000);
    }
});

document.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch") return;
    const control = e.target.closest("button, a, .action-btn, .category-chip, .filter-switch__btn, .app-item, .prime-btn");
    if (control && typeof control.blur === "function") {
        setTimeout(() => control.blur(), 0);
    }
}, { passive: true });
