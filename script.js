(() => {
  "use strict";

  const STORAGE_KEY = "cardcraft_business_card_v1";

  const SAMPLE_DATA = {
    fullName: "Aarav Mehta",
    jobTitle: "Senior Product Designer",
    company: "Studio North",
    tagline: "Crafting calm, human-centered web and mobile experiences.",
    email: "aarav@studionorth.design",
    phone: "+91 98765 43210",
    website: "www.studionorth.design",
    location: "Bengaluru, India",
    linkedin: "linkedin.com/in/aaravmehta",
    github: "github.com/aaravmehta",
    twitter: "@aaravdesigns",
    instagram: "",
    template: "modern",
    accentColor: "#4f46e5",
    fontFamily: "sans",
    cornerRadius: "18px",
    showAvatar: true,
    showPattern: true,
    photoDataUrl: ""
  };

  const EMPTY_DATA = {
    fullName: "",
    jobTitle: "",
    company: "",
    tagline: "",
    email: "",
    phone: "",
    website: "",
    location: "",
    linkedin: "",
    github: "",
    twitter: "",
    instagram: "",
    template: "modern",
    accentColor: "#4f46e5",
    fontFamily: "sans",
    cornerRadius: "18px",
    showAvatar: true,
    showPattern: true,
    photoDataUrl: ""
  };

  const FONT_MAP = {
    sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"Cascadia Mono", Consolas, "Courier New", monospace'
  };

  const TEXT_FIELDS = [
    "fullName",
    "jobTitle",
    "company",
    "tagline",
    "email",
    "phone",
    "website",
    "location",
    "linkedin",
    "github",
    "twitter",
    "instagram"
  ];

  const ICONS = {
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    website: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  let state = loadState();
  let isFlipped = false;
  let toastTimer = null;

  // Cache DOM references
  const $ = (id) => document.getElementById(id);
  const businessCard = $("businessCard");
  const photoInput = $("photoInput");
  const photoPreviewImg = $("photoPreviewImg");
  const photoInitials = $("photoInitials");
  const btnRemovePhoto = $("btnRemovePhoto");
  const cardAvatarImg = $("cardAvatarImg");
  const cardInitials = $("cardInitials");
  const splitAvatar = $("splitAvatar");
  const toastEl = $("toast");

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...SAMPLE_DATA, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return { ...SAMPLE_DATA };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g. very large uploaded photo)
    }
  }

  function getInitials(name, company) {
    const source = (name || company || "BC").trim();
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function formatSocialLabel(network, raw) {
    const cleaned = raw.trim().replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
    if (!cleaned) return "";
    if (network === "LinkedIn") return `in: ${cleaned.replace(/^linkedin\.com\/(in\/)?/i, "")}`;
    if (network === "GitHub") return `gh: ${cleaned.replace(/^github\.com\//i, "")}`;
    if (network === "X") return cleaned.startsWith("@") ? cleaned : `@${cleaned.replace(/^(twitter|x)\.com\//i, "")}`;
    if (network === "Instagram") return cleaned.startsWith("@") ? `ig: ${cleaned}` : `ig: @${cleaned.replace(/^instagram\.com\//i, "")}`;
    return cleaned;
  }

  function syncFormFromState() {
    TEXT_FIELDS.forEach((field) => {
      const el = $(field);
      if (el) el.value = state[field] || "";
    });

    $("accentColor").value = state.accentColor;
    $("fontFamily").value = state.fontFamily;
    $("showAvatar").checked = state.showAvatar;
    $("showPattern").checked = state.showPattern;

    document.querySelectorAll(".template-choice").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.template === state.template);
    });

    document.querySelectorAll(".swatch").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.color.toLowerCase() === state.accentColor.toLowerCase());
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.radius === state.cornerRadius);
    });
  }

  function renderAvatar() {
    const initials = getInitials(state.fullName, state.company);
    photoInitials.textContent = initials;
    cardInitials.textContent = initials;
    $("backMonogram").textContent = initials;

    if (state.photoDataUrl) {
      photoPreviewImg.src = state.photoDataUrl;
      photoPreviewImg.hidden = false;
      photoInitials.hidden = true;
      btnRemovePhoto.hidden = false;

      cardAvatarImg.src = state.photoDataUrl;
      cardAvatarImg.hidden = false;
      cardInitials.hidden = true;

      splitAvatar.innerHTML = "";
      const img = document.createElement("img");
      img.src = state.photoDataUrl;
      img.alt = "Profile";
      splitAvatar.appendChild(img);
    } else {
      photoPreviewImg.hidden = true;
      photoPreviewImg.removeAttribute("src");
      photoInitials.hidden = false;
      btnRemovePhoto.hidden = true;

      cardAvatarImg.hidden = true;
      cardAvatarImg.removeAttribute("src");
      cardInitials.hidden = false;

      splitAvatar.textContent = initials;
    }
  }

  function renderCard() {
    // Apply theme CSS variables
    document.documentElement.style.setProperty("--accent", state.accentColor);
    document.documentElement.style.setProperty("--card-radius", state.cornerRadius);
    document.documentElement.style.setProperty("--card-font", FONT_MAP[state.fontFamily] || FONT_MAP.sans);

    // Apply template and modifiers
    businessCard.className = `business-card template-${state.template}`;
    if (isFlipped) businessCard.classList.add("is-flipped");
    if (!state.showAvatar) businessCard.classList.add("hide-avatar");
    if (!state.showPattern) businessCard.classList.add("no-pattern");

    // Front text
    $("previewName").textContent = state.fullName || "Your Name";
    $("previewRole").textContent = state.jobTitle || "Job Title";
    $("previewCompany").textContent = state.company;
    $("previewCompany").hidden = !state.company;
    $("previewTagline").textContent = state.tagline;
    $("previewTagline").hidden = !state.tagline;

    // Back text
    $("backCompany").textContent = state.company || state.fullName || "Your Brand";
    const backMeta = [state.fullName, state.jobTitle].filter(Boolean).join(" · ");
    $("backName").textContent = backMeta || "Digital Business Card";
    $("backWebsite").textContent = state.website;
    $("backWebsite").hidden = !state.website;
    $("backLocation").textContent = state.location;
    $("backLocation").hidden = !state.location;

    // Contacts
    const contactEntries = [
      { key: "email", value: state.email },
      { key: "phone", value: state.phone },
      { key: "website", value: state.website },
      { key: "location", value: state.location }
    ].filter((item) => item.value.trim());

    $("previewContacts").innerHTML = contactEntries
      .map(
        (item) =>
          `<div class="contact-item">${ICONS[item.key]}<span>${escapeHtml(item.value)}</span></div>`
      )
      .join("");

    // Social pills
    const socials = [
      { name: "LinkedIn", value: state.linkedin },
      { name: "GitHub", value: state.github },
      { name: "X", value: state.twitter },
      { name: "Instagram", value: state.instagram }
    ]
      .map((s) => formatSocialLabel(s.name, s.value))
      .filter(Boolean);

    const socialsContainer = $("previewSocials");
    socialsContainer.innerHTML = socials
      .map((label) => `<span class="social-pill">${escapeHtml(label)}</span>`)
      .join("");
    socialsContainer.hidden = socials.length === 0;

    renderAvatar();
    saveState();
  }

  function toggleFlip() {
    isFlipped = !isFlipped;
    businessCard.classList.toggle("is-flipped", isFlipped);
    $("flipLabel").textContent = isFlipped ? "Show Front" : "Show Back";
  }

  // Export vCard (.vcf)
  function downloadVCard() {
    const name = state.fullName.trim() || "Contact";
    const parts = name.split(/\s+/);
    const first = parts[0] || "";
    const last = parts.slice(1).join(" ");
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${last};${first};;;`,
      `FN:${name}`,
      state.company ? `ORG:${state.company}` : "",
      state.jobTitle ? `TITLE:${state.jobTitle}` : "",
      state.phone ? `TEL;TYPE=CELL:${state.phone}` : "",
      state.email ? `EMAIL:${state.email}` : "",
      state.website
        ? `URL:${state.website.startsWith("http") ? state.website : "https://" + state.website}`
        : "",
      state.location ? `ADR;TYPE=WORK:;;${state.location};;;;` : "",
      state.tagline ? `NOTE:${state.tagline.replace(/\r?\n/g, " ")}` : "",
      "END:VCARD"
    ].filter(Boolean);

    const blob = new Blob([lines.join("\r\n")], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "business-card"}.vcf`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("vCard (.vcf) downloaded!");
  }

  // Copy contact summary
  async function copyContactText() {
    const summary = [
      state.fullName,
      [state.jobTitle, state.company].filter(Boolean).join(" at "),
      state.email ? `Email: ${state.email}` : "",
      state.phone ? `Phone: ${state.phone}` : "",
      state.website ? `Web: ${state.website}` : "",
      state.location ? `Location: ${state.location}` : "",
      state.linkedin ? `LinkedIn: ${state.linkedin}` : "",
      state.github ? `GitHub: ${state.github}` : "",
      state.twitter ? `X: ${state.twitter}` : "",
      state.instagram ? `Instagram: ${state.instagram}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary || "No contact details entered yet.");
      showToast("Contact details copied!");
    } catch {
      showToast("Could not access clipboard.");
    }
  }

  // Pure Canvas PNG Export (works 100% offline with crisp 2x resolution)
  function mixHex(hex, targetHex, amount) {
    const parse = (h) => {
      const clean = h.replace("#", "");
      const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };
    const a = parse(hex);
    const b = parse(targetHex);
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * amount));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  function hexAlpha(hex, alpha) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length === maxLines) break;
      } else {
        current = test;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    return lines;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawAvatarBox(ctx, img, initials, x, y, size, radius, bg, fg, borderColor) {
    ctx.save();
    roundRectPath(ctx, x, y, size, size, radius);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.clip();

    if (img) {
      const scale = Math.max(size / img.width, size / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = fg;
      ctx.font = `700 ${Math.round(size * 0.36)}px ${ctx.__cardFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, x + size / 2, y + size / 2 + 1);
    }
    ctx.restore();

    if (borderColor) {
      ctx.save();
      roundRectPath(ctx, x, y, size, size, radius);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let out = text;
    while (out.length > 0 && ctx.measureText(out + "…").width > maxWidth) {
      out = out.slice(0, -1);
    }
    return out + "…";
  }

  async function downloadPng() {
    const W = 1050;
    const H = 600;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const font = FONT_MAP[state.fontFamily] || FONT_MAP.sans;
    ctx.__cardFont = font;

    const accent = state.accentColor;
    const tpl = state.template;
    const radius = parseInt(state.cornerRadius, 10) * 2;
    const initials = getInitials(state.fullName, state.company);
    const photo = state.showAvatar ? await loadImage(state.photoDataUrl) : null;

    // Clip card shape
    roundRectPath(ctx, 0, 0, W, H, radius);
    ctx.save();
    ctx.clip();

    // Background by template
    if (tpl === "gradient") {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, accent);
      grad.addColorStop(1, mixHex(accent, "#0f172a", 0.58));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    } else if (tpl === "dark") {
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
    }

    // Optional pattern glow
    if (state.showPattern) {
      const glow = ctx.createRadialGradient(W * 0.9, H * 0.14, 10, W * 0.9, H * 0.14, W * 0.48);
      if (tpl === "gradient") {
        glow.addColorStop(0, "rgba(255,255,255,0.22)");
      } else if (tpl === "dark") {
        glow.addColorStop(0, hexAlpha(accent, 0.48));
      } else {
        glow.addColorStop(0, hexAlpha(accent, 0.14));
      }
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }

    let contentX = 64;
    let contentW = W - 128;

    // Left bar or sidebar
    if (tpl === "modern") {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 20, H);
      contentX = 78;
      contentW = W - 134;
    } else if (tpl === "split") {
      const sideW = Math.round(W * 0.31);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, sideW, H);
      if (state.showAvatar) {
        drawAvatarBox(
          ctx,
          photo,
          initials,
          (sideW - 156) / 2,
          (H - 156) / 2,
          156,
          40,
          "rgba(255,255,255,0.2)",
          "#ffffff",
          "rgba(255,255,255,0.45)"
        );
      }
      contentX = sideW + 52;
      contentW = W - sideW - 100;
    }

    const isLightText = tpl === "gradient" || tpl === "dark";
    const mainText = isLightText ? "#ffffff" : "#0f172a";
    const subText = isLightText ? "rgba(255,255,255,0.78)" : "rgba(15,23,42,0.68)";
    const accentText =
      tpl === "gradient" ? "rgba(255,255,255,0.92)" : tpl === "dark" ? mixHex(accent, "#ffffff", 0.35) : accent;

    // Header (avatar + identity)
    let textX = contentX;
    let textW = contentW;
    const headerY = 74;

    if (tpl !== "split" && state.showAvatar) {
      drawAvatarBox(
        ctx,
        photo,
        initials,
        contentX,
        headerY,
        112,
        28,
        tpl === "gradient" ? "rgba(255,255,255,0.18)" : accent,
        "#ffffff",
        tpl === "gradient" ? "rgba(255,255,255,0.35)" : null
      );
      textX = contentX + 140;
      textW = contentW - 140;
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = mainText;
    ctx.font = `700 46px ${font}`;
    ctx.fillText(fitText(ctx, state.fullName || "Your Name", textW), textX, headerY + 6);

    ctx.fillStyle = accentText;
    ctx.font = `600 26px ${font}`;
    ctx.fillText(fitText(ctx, state.jobTitle || "Job Title", textW), textX, headerY + 60);

    if (state.company) {
      ctx.fillStyle = subText;
      ctx.font = `400 23px ${font}`;
      ctx.fillText(fitText(ctx, state.company, textW), textX, headerY + 94);
    }

    // Tagline
    let curY = headerY + 162;
    if (state.tagline) {
      ctx.fillStyle = subText;
      ctx.font = `400 23px ${font}`;
      const lines = wrapLines(ctx, state.tagline, contentW, 2);
      lines.forEach((line) => {
        ctx.fillText(line, contentX, curY);
        curY += 32;
      });
    }

    // Contacts
    const contacts = [
      state.email && { label: "Email", value: state.email },
      state.phone && { label: "Phone", value: state.phone },
      state.website && { label: "Web", value: state.website },
      state.location && { label: "City", value: state.location }
    ].filter(Boolean);

    const contactsStartY = tpl === "split" ? 316 : 368;
    const colCount = tpl === "split" ? 1 : 2;
    const colW = contentW / colCount;
    ctx.font = `500 21px ${font}`;

    contacts.forEach((item, idx) => {
      const col = idx % colCount;
      const row = Math.floor(idx / colCount);
      const cx = contentX + col * colW;
      const cy = contactsStartY + row * 40;
      ctx.fillStyle = accentText;
      ctx.fillText(`${item.label}:`, cx, cy);
      const labelW = ctx.measureText(`${item.label}: `).width;
      ctx.fillStyle = mainText;
      ctx.fillText(fitText(ctx, item.value, colW - labelW - 18), cx + labelW, cy);
    });

    // Social pills
    const socialLabels = [
      formatSocialLabel("LinkedIn", state.linkedin),
      formatSocialLabel("GitHub", state.github),
      formatSocialLabel("X", state.twitter),
      formatSocialLabel("Instagram", state.instagram)
    ].filter(Boolean);

    if (socialLabels.length > 0) {
      let px = contentX;
      const py = H - 86;
      ctx.font = `600 18px ${font}`;
      for (const label of socialLabels) {
        const pillW = Math.min(ctx.measureText(label).width + 32, 260);
        if (px + pillW > contentX + contentW) break;
        roundRectPath(ctx, px, py, pillW, 38, 19);
        ctx.fillStyle =
          tpl === "gradient"
            ? "rgba(255,255,255,0.2)"
            : tpl === "dark"
              ? hexAlpha(accent, 0.28)
              : hexAlpha(accent, 0.12);
        ctx.fill();
        ctx.fillStyle = accentText;
        ctx.textBaseline = "middle";
        ctx.fillText(fitText(ctx, label, pillW - 24), px + 16, py + 20);
        px += pillW + 12;
      }
    }

    ctx.restore();

    const fileBase = (state.fullName || "business-card")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `${fileBase || "business-card"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Card exported as PNG!");
  }

  // Event Wiring
  function bindEvents() {
    // Tabs
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".tab-panel").forEach((panel) => {
          const active = panel.id === `panel-${target}`;
          panel.classList.toggle("active", active);
          panel.hidden = !active;
        });
      });
    });

    // Text inputs
    TEXT_FIELDS.forEach((field) => {
      const el = $(field);
      if (!el) return;
      el.addEventListener("input", () => {
        state[field] = el.value;
        renderCard();
      });
    });

    // Template selection
    document.querySelectorAll(".template-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.template = btn.dataset.template;
        document.querySelectorAll(".template-choice").forEach((b) => b.classList.toggle("active", b === btn));
        renderCard();
      });
    });

    // Color swatches
    document.querySelectorAll(".swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.accentColor = btn.dataset.color;
        $("accentColor").value = state.accentColor;
        document.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === btn));
        renderCard();
      });
    });

    $("accentColor").addEventListener("input", (e) => {
      state.accentColor = e.target.value;
      document.querySelectorAll(".swatch").forEach((b) => {
        b.classList.toggle("active", b.dataset.color.toLowerCase() === state.accentColor.toLowerCase());
      });
      renderCard();
    });

    // Font family
    $("fontFamily").addEventListener("change", (e) => {
      state.fontFamily = e.target.value;
      renderCard();
    });

    // Corner radius
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cornerRadius = btn.dataset.radius;
        document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderCard();
      });
    });

    // Toggles
    $("showAvatar").addEventListener("change", (e) => {
      state.showAvatar = e.target.checked;
      renderCard();
    });

    $("showPattern").addEventListener("change", (e) => {
      state.showPattern = e.target.checked;
      renderCard();
    });

    // Photo upload
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file.");
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        showToast("Please choose an image smaller than 4 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.photoDataUrl = String(reader.result || "");
        state.showAvatar = true;
        $("showAvatar").checked = true;
        renderCard();
        showToast("Photo added!");
      };
      reader.readAsDataURL(file);
    });

    btnRemovePhoto.addEventListener("click", () => {
      state.photoDataUrl = "";
      photoInput.value = "";
      renderCard();
      showToast("Photo removed.");
    });

    // Flip card
    businessCard.addEventListener("click", toggleFlip);
    $("btnFlip").addEventListener("click", toggleFlip);

    // Actions
    $("btnDownloadPng").addEventListener("click", downloadPng);
    $("btnDownloadPngTop").addEventListener("click", downloadPng);
    $("btnDownloadVcf").addEventListener("click", downloadVCard);
    $("btnCopyText").addEventListener("click", copyContactText);
    $("btnPrint").addEventListener("click", () => window.print());

    $("btnSample").addEventListener("click", () => {
      state = { ...SAMPLE_DATA };
      photoInput.value = "";
      syncFormFromState();
      renderCard();
      showToast("Sample card loaded!");
    });

    $("btnReset").addEventListener("click", () => {
      state = { ...EMPTY_DATA };
      photoInput.value = "";
      syncFormFromState();
      renderCard();
      showToast("All fields cleared.");
    });
  }

  // Initialize
  syncFormFromState();
  renderCard();
  bindEvents();
})();
