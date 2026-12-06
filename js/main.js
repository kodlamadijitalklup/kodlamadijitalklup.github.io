/**
 * Doğu Karadeniz Yeşil Bilişim Zirvesi ve Sürdürülebilir Kodlama Maratonu
 * Ana Etkileşim ve Erişilebilirlik Modülü
 */
(() => {
    "use strict";

    // 1. Merkezi etkinlik yapılandırmasını DOM'a uygula
    const applyEventConfig = () => {
        const cfg = window.EVENT_CONFIG;
        if (!cfg) return;

        document.querySelectorAll("[data-event-field]").forEach((el) => {
            const key = el.getAttribute("data-event-field");
            if (key && Object.prototype.hasOwnProperty.call(cfg, key)) {
                el.textContent = cfg[key];
            }
        });

        document.querySelectorAll("[data-event-href]").forEach((el) => {
            const key = el.getAttribute("data-event-href");
            if (key && Object.prototype.hasOwnProperty.call(cfg, key)) {
                el.setAttribute("href", cfg[key]);
            }
        });
    };

    // 2. Sticky Header & Mobil Navigasyon
    const initNavigation = () => {
        const header = document.querySelector(".site-header");
        const menuToggle = document.getElementById("menu-toggle");
        const navMenu = document.getElementById("nav-menu");

        const onScroll = () => {
            if (!header) return;
            header.classList.toggle("is-scrolled", window.scrollY > 16);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        if (!menuToggle || !navMenu) return;

        const closeMenu = () => {
            navMenu.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Menüyü aç");
        };

        menuToggle.addEventListener("click", () => {
            const willOpen = !navMenu.classList.contains("is-open");
            navMenu.classList.toggle("is-open", willOpen);
            menuToggle.setAttribute("aria-expanded", String(willOpen));
            menuToggle.setAttribute("aria-label", willOpen ? "Menüyü kapat" : "Menüyü aç");
        });

        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
                closeMenu();
                menuToggle.focus();
            }
        });

        // Tek sayfa bölümleri için aktif bağlantı takibi (ScrollSpy)
        const sectionLinks = Array.from(navMenu.querySelectorAll('a[href^="#"]'));
        const sections = sectionLinks
            .map((link) => document.querySelector(link.getAttribute("href")))
            .filter(Boolean);

        if (sections.length && "IntersectionObserver" in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = `#${entry.target.id}`;
                        sectionLinks.forEach((link) => {
                            link.classList.toggle("is-active", link.getAttribute("href") === id);
                        });
                    });
                },
                { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
            );
            sections.forEach((sec) => observer.observe(sec));
        }
    };

    // 3. Hackathon Kod Karşılaştırma Sekmeleri
    const initCodeTabs = () => {
        const tablist = document.querySelector("[data-code-tabs]");
        if (!tablist) return;

        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const panels = Array.from(document.querySelectorAll('[data-code-panel]'));

        const activateTab = (targetTab) => {
            const targetId = targetTab.getAttribute("data-target");
            tabs.forEach((tab) => {
                const isSelected = tab === targetTab;
                tab.classList.toggle("is-active", isSelected);
                tab.setAttribute("aria-selected", String(isSelected));
                tab.setAttribute("tabindex", isSelected ? "0" : "-1");
            });

            panels.forEach((panel) => {
                const isMatch = panel.getAttribute("data-code-panel") === targetId;
                panel.classList.toggle("is-active", isMatch);
                panel.hidden = !isMatch;
            });
        };

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => activateTab(tab));
            tab.addEventListener("keydown", (e) => {
                const idx = tabs.indexOf(tab);
                if (e.key === "ArrowRight") {
                    e.preventDefault();
                    const next = tabs[(idx + 1) % tabs.length];
                    activateTab(next);
                    next.focus();
                } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
                    activateTab(prev);
                    prev.focus();
                }
            });
        });
    };

    // 4. Sıkça Sorulan Sorular (Accordion)
    const initAccordion = () => {
        const items = document.querySelectorAll(".faq-item");
        if (!items.length) return;

        items.forEach((item) => {
            const trigger = item.querySelector(".faq-trigger");
            const panel = item.querySelector(".faq-panel");
            if (!trigger || !panel) return;

            trigger.addEventListener("click", () => {
                const isOpen = item.classList.contains("is-open");

                // Diğer açık öğeleri kapat (temiz odak)
                items.forEach((other) => {
                    if (other !== item) {
                        other.classList.remove("is-open");
                        const otherBtn = other.querySelector(".faq-trigger");
                        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
                    }
                });

                item.classList.toggle("is-open", !isOpen);
                trigger.setAttribute("aria-expanded", String(!isOpen));
            });
        });
    };

    // 5. Etkinlik Afişi Lightbox Modalı
    const initPosterModal = () => {
        const modal = document.getElementById("poster-modal");
        const closeBtn = document.getElementById("poster-modal-close");
        const openers = document.querySelectorAll("[data-open-poster]");
        if (!modal || !openers.length) return;

        let lastFocused = null;

        const openModal = (triggerEl) => {
            lastFocused = triggerEl;
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            if (closeBtn) closeBtn.focus();
        };

        const closeModal = () => {
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
            if (lastFocused) lastFocused.focus();
        };

        openers.forEach((btn) => {
            btn.addEventListener("click", () => openModal(btn));
        });

        if (closeBtn) closeBtn.addEventListener("click", closeModal);

        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("is-open")) {
                closeModal();
            }
        });
    };

    document.addEventListener("DOMContentLoaded", () => {
        applyEventConfig();
        initNavigation();
        initCodeTabs();
        initAccordion();
        initPosterModal();
    });
})();
