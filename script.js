(function () {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav]");
  const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
  const internalHashLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
  const rowToggles = Array.from(document.querySelectorAll("[data-row-toggle]"));
  const contactForm = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-form-status]");

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
    nav.classList.toggle("is-open", open);
  }

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function setActiveLink() {
    if (!navLinks.length) return;
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href");
        if (!id || !id.startsWith("#")) return null;
        return { link, section: document.querySelector(id) };
      })
      .filter((item) => item && item.section);

    const current = sections
      .filter((item) => item.section.getBoundingClientRect().top <= 130)
      .pop();

    navLinks.forEach((link) => link.classList.remove("is-active"));
    if (current) {
      current.link.classList.add("is-active");
      return;
    }

    const homeLink = navLinks.find((link) => link.getAttribute("href") === "#home");
    if (homeLink) homeLink.classList.add("is-active");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  window.addEventListener("scroll", () => {
    updateHeader();
    setActiveLink();
  }, { passive: true });

  updateHeader();
  setActiveLink();

  internalHashLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      setMenu(false);

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const headerOffset = header ? header.getBoundingClientRect().height + 18 : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(targetTop, 0), behavior: reducedMotion ? "auto" : "smooth" });
      history.pushState(null, "", hash);
      window.setTimeout(setActiveLink, reducedMotion ? 0 : 260);
    });
  });

  rowToggles.forEach((button) => {
    button.addEventListener("click", () => {
      const row = button.closest(".service-row");
      if (!row) return;
      const open = !row.classList.contains("is-open");
      row.classList.toggle("is-open", open);
      button.textContent = open ? "-" : "+";
      button.setAttribute("aria-expanded", String(open));
    });
    button.setAttribute("aria-expanded", "false");
  });

  function markError(field, hasError) {
    field.classList.toggle("field-error", hasError);
    field.setAttribute("aria-invalid", hasError ? "true" : "false");
  }

  function focusFirstInvalid(fields) {
    const firstInvalid = Object.values(fields).find((field) => field.getAttribute("aria-invalid") === "true");
    if (firstInvalid) firstInvalid.focus();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm && status) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const requestSubject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const fields = {
        name: contactForm.elements.name,
        phone: contactForm.elements.phone,
        email: contactForm.elements.email,
        subject: contactForm.elements.subject,
        message: contactForm.elements.message
      };

      Object.values(fields).forEach((field) => markError(field, false));
      status.classList.remove("is-ok");

      if (!name || !phone || !email || !requestSubject || !message) {
        status.textContent = "Vul alle velden in om uw bericht te versturen.";
        markError(fields.name, !name);
        markError(fields.phone, !phone);
        markError(fields.email, !email);
        markError(fields.subject, !requestSubject);
        markError(fields.message, !message);
        focusFirstInvalid(fields);
        return;
      }

      if (!isValidEmail(email)) {
        status.textContent = "Vul een geldig e-mailadres in.";
        markError(fields.email, true);
        fields.email.focus();
        return;
      }

      const subject = encodeURIComponent("Nieuwe aanvraag via website PROFI-PDV");
      const body = encodeURIComponent(
        `Naam: ${name}\nTelefoon: ${phone}\nE-mail: ${email}\nOnderwerp: ${requestSubject}\nBericht:\n${message}`
      );

      status.textContent = "Uw e-mailprogramma wordt geopend.";
      status.classList.add("is-ok");
      window.location.href = `mailto:profipdv@gmail.com?subject=${subject}&body=${body}`;
    });

    ["input", "change"].forEach((eventName) => {
      contactForm.addEventListener(eventName, (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) return;
        markError(field, false);
        if (status.textContent) {
          status.textContent = "";
          status.classList.remove("is-ok");
        }
      });
    });
  }
})();
