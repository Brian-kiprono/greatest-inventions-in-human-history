/**
 * Greatest Inventions in History - Interactive Navigation Script
 * Features: smooth scrolling, active nav highlighting on scroll, 
 * jump-to-top button visibility, keyboard accessibility, and URL hash handling.
 */
(function() {
    'use strict';

    // ---------- DOM ELEMENTS ----------
    const navContainer = document.getElementById('mainNav');
    const navButtons = document.querySelectorAll('.nav-btn');
    const jumpTopButton = document.getElementById('jumpTop');

    // Build arrays of section IDs and their DOM elements
    const sectionIds = Array.from(navButtons).map(btn => btn.getAttribute('data-target'));
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

    // ---------- HELPER: Determine which section is currently in view ----------
    function getCurrentSectionId() {
        let currentId = sectionIds[0] || 'intro';
        const detectionZone = window.innerHeight / 3;

        // Loop from bottom to top; the first section whose top is above the detection zone wins
        for (let i = sections.length - 1; i >= 0; i--) {
            const section = sections[i];
            if (!section) continue;
            const rect = section.getBoundingClientRect();
            if (rect.top <= detectionZone) {
                currentId = sectionIds[i];
                break;
            }
        }
        return currentId;
    }

    // ---------- Update active class on all navigation buttons ----------
    function updateActiveNav() {
        const currentId = getCurrentSectionId();
        navButtons.forEach(btn => {
            const target = btn.getAttribute('data-target');
            if (target === currentId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ---------- Smooth scroll to a target section with offset for sticky nav ----------
    function scrollToSection(targetId) {
        const targetElement = document.getElementById(targetId);
        if (!targetElement) return;

        // Calculate offset to account for the sticky navigation bar
        const navHeight = navContainer ? navContainer.offsetHeight + 30 : 80;
        const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - navHeight;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }

    // ---------- EVENT: Navigation button clicks ----------
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');

            // Immediately update active state for responsiveness
            navButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            scrollToSection(targetId);

            // Accessibility: move focus to the target section
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.setAttribute('tabindex', '-1');
                targetSection.focus({ preventScroll: true });
            }
        });

        // Keyboard accessibility: allow Enter/Space to activate buttons
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // ---------- EVENT: Jump to top button ----------
    if (jumpTopButton) {
        jumpTopButton.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // Show/hide jump button based on scroll distance
        function updateJumpButtonVisibility() {
            const shouldShow = window.pageYOffset > 700;
            jumpTopButton.style.opacity = shouldShow ? '1' : '0';
            jumpTopButton.style.pointerEvents = shouldShow ? 'auto' : 'none';
        }

        // Initial state
        updateJumpButtonVisibility();

        // Update on scroll (throttled with requestAnimationFrame)
        let ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(function() {
                    updateJumpButtonVisibility();
                    updateActiveNav();
                    ticking = false;
                });
                ticking = true;
            }
        });
    } else {
        // If no jump button exists, still update active nav on scroll
        let ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(function() {
                    updateActiveNav();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // ---------- Handle URL hash on page load (e.g., index.html#medicine) ----------
    function handleInitialHash() {
        if (window.location.hash) {
            const hashId = window.location.hash.substring(1);
            // Verify it matches one of our section IDs
            if (sectionIds.includes(hashId)) {
                // Small delay to ensure DOM is fully rendered
                setTimeout(function() {
                    scrollToSection(hashId);
                }, 150);
            }
        }
    }

    // ---------- Initialize everything after DOM is ready ----------
    function initialize() {
        updateActiveNav();
        handleInitialHash();

        // Set initial focus to the first nav button for accessibility
        if (navButtons.length > 0) {
            navButtons[0].setAttribute('tabindex', '0');
        }
    }

    // Run initialization when DOM is fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        // DOM is already ready
        initialize();
    }

})();