const DOMCache = {
  elements: {},
  get(selector) {
    if (!this.elements[selector]) {
      this.elements[selector] = document.querySelector(selector);
    }
    return this.elements[selector];
  },
  getAll(selector) {
    const cacheKey = `${selector}_all`;
    if (!this.elements[cacheKey]) {
      this.elements[cacheKey] = document.querySelectorAll(selector);
    }
    return this.elements[cacheKey];
  },
};

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = DOMCache.get(".menu-toggle");
    const primaryMenuContainer = DOMCache.get(".primary-menu-container");
    const mobileMenuClose = DOMCache.get(".mobile-menu-close");
    const body = document.body;

    if (!menuToggle || !primaryMenuContainer) {
      return;
    }

    function openMenu() {
      menuToggle.classList.add("active");
      menuToggle.setAttribute("aria-expanded", "true");
      primaryMenuContainer.classList.add("active");
      body.style.overflow = "hidden";
    }

    function closeMenu() {
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      primaryMenuContainer.classList.remove("active");
      body.style.overflow = "";
    }

    function toggleMenu() {
      if (menuToggle.classList.contains("active")) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    menuToggle.addEventListener("click", function (e) {
      e.preventDefault();
      toggleMenu();
    });

    if (mobileMenuClose) {
      mobileMenuClose.addEventListener("click", function (e) {
        e.preventDefault();
        closeMenu();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuToggle.classList.contains("active")) {
        closeMenu();
      }
    });

    const menuLinks = primaryMenuContainer
      ? primaryMenuContainer.querySelectorAll(".nav-menu a")
      : [];
    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (
          window.innerWidth <= 768 &&
          !link.parentElement.querySelector(".sub-menu")
        ) {
          closeMenu();
        }
      });
    });

    const menuItems = primaryMenuContainer.querySelectorAll(
      ".menu-item-has-children > a"
    );
    menuItems.forEach(function (item) {
      const toggleBtn = document.createElement("button");
      toggleBtn.className = "submenu-toggle";
      toggleBtn.innerHTML = "+";
      toggleBtn.setAttribute("aria-label", "Toggle submenu");

      item.addEventListener("click", function (e) {
        if (window.innerWidth <= 768) {
          const submenu = item.nextElementSibling;
          if (submenu && submenu.classList.contains("sub-menu")) {
            e.preventDefault();
            submenu.style.display =
              submenu.style.display === "block" ? "none" : "block";
            toggleBtn.innerHTML = submenu.style.display === "block" ? "-" : "+";
          }
        }
      });
    });

    let resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (
          window.innerWidth > 768 &&
          menuToggle.classList.contains("active")
        ) {
          closeMenu();
        }
      }, 250);
    });

    const focusableElements = primaryMenuContainer.querySelectorAll(
      'a[href], button, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length > 0) {
      const firstFocusableElement = focusableElements[0];
      const lastFocusableElement =
        focusableElements[focusableElements.length - 1];

      primaryMenuContainer.addEventListener("keydown", function (e) {
        if (e.key === "Tab" && menuToggle.classList.contains("active")) {
          if (e.shiftKey) {
            if (document.activeElement === firstFocusableElement) {
              e.preventDefault();
              lastFocusableElement.focus();
            }
          } else {
            if (document.activeElement === lastFocusableElement) {
              e.preventDefault();
              firstFocusableElement.focus();
            }
          }
        }
      });
    }
  });
})();

document.addEventListener("DOMContentLoaded", function () {
  if (!DOMCache.get(".faq-layout-accordion")) return;

  const faqItems = DOMCache.getAll("[data-faq-item]");

  faqItems.forEach(function (item, index) {
    const toggle = item.querySelector("[data-faq-toggle]");
    const answer = item.querySelector("[data-faq-answer]");
    const icon = item.querySelector("[data-faq-icon]");

    toggle.addEventListener("click", function () {
      const isOpen = answer.classList.contains("faq-open");

      if (isOpen) {
        answer.classList.remove("faq-open");
        answer.style.display = "none";
        icon.textContent = "+";
        toggle.setAttribute("aria-expanded", "false");
      } else {
        answer.classList.add("faq-open");
        answer.style.display = "block";
        icon.textContent = "−";
        toggle.setAttribute("aria-expanded", "true");
      }
    });

    toggle.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle.click();
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const carousel = document.getElementById("testimonials-carousel");
  if (!carousel) return;

  const slides = carousel.querySelectorAll(".testimonial-slide");
  const dots = carousel.querySelectorAll(".carousel-dot");
  const prevBtn = carousel.querySelector(".prev-btn");
  const nextBtn = carousel.querySelector(".next-btn");

  if (slides.length <= 1) return;

  let currentSlide = 0;
  const totalSlides = slides.length;

  function showSlide(index) {
    slides.forEach((slide) => slide.classList.remove("active"));
    dots.forEach((dot) => dot.classList.remove("active"));

    slides[index].classList.add("active");
    if (dots[index]) {
      dots[index].classList.add("active");
    }

    currentSlide = index;

    updateButtons();
  }

  function nextSlide() {
    const next = (currentSlide + 1) % totalSlides;
    showSlide(next);
  }

  function prevSlide() {
    const prev = (currentSlide - 1 + totalSlides) % totalSlides;
    showSlide(prev);
  }

  function updateButtons() {
    if (prevBtn) {
      prevBtn.disabled = false;
    }
    if (nextBtn) {
      nextBtn.disabled = false;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      prevSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      nextSlide();
    });
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", function () {
      showSlide(index);
    });
  });

  let startX = 0;
  let isDragging = false;

  carousel.addEventListener(
    "touchstart",
    function (e) {
      startX = e.touches[0].clientX;
      isDragging = true;
    },
    { passive: true }
  );

  carousel.addEventListener(
    "touchmove",
    function (e) {
      if (!isDragging) return;
      e.preventDefault();
    },
    { passive: false }
  );

  carousel.addEventListener(
    "touchend",
    function (e) {
      if (!isDragging) return;

      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }

      isDragging = false;
    },
    { passive: true }
  );

  document.addEventListener("keydown", function (e) {
    if (
      carousel.matches(":hover") ||
      document.activeElement.closest("#testimonials-carousel")
    ) {
      if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "ArrowRight") {
        nextSlide();
      }
    }
  });

  showSlide(0);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("fake-subscription-form");
  const emailInput = document.getElementById("subscription-email");
  const formWrapper = document.getElementById("subscription-form");
  const thankYouMessage = document.getElementById("subscription-thank-you");

  const errorMessageEl = document.getElementById("form-error-message");

  function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.classList.add("show");
    emailInput.closest(".subscription-input-wrapper").classList.add("error");

    setTimeout(() => {
      hideError();
    }, 5000);
  }

  function hideError() {
    errorMessageEl.classList.remove("show");
    emailInput.closest(".subscription-input-wrapper").classList.remove("error");
    setTimeout(() => {
      errorMessageEl.textContent = "";
    }, 300);
  }

  function showButtonLoading(button) {
    button.classList.add("loading");
    button.disabled = true;
    button.querySelector(".button-spinner").style.display = "block";
  }

  function hideButtonLoading(button) {
    button.classList.remove("loading");
    button.disabled = false;
    button.querySelector(".button-spinner").style.display = "none";
  }

  if (form && emailInput && formWrapper && thankYouMessage && errorMessageEl) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      hideError();

      const email = emailInput.value.trim();
      const button = form.querySelector(".subscription-button");

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email) {
        showError("Please enter your email address.");
        emailInput.focus();
        return;
      }

      if (!emailRegex.test(email)) {
        showError("Please enter a valid email address.");
        emailInput.focus();
        return;
      }

      showButtonLoading(button);

      const simulateApiCall = new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.1) {
            resolve({ status: "success" });
          } else {
            reject(new Error("Network error occurred. Please try again."));
          }
        }, 1500);
      });

      simulateApiCall
        .then(() => {
          hideButtonLoading(button);
          formWrapper.classList.add("fade-out");

          setTimeout(() => {
            formWrapper.style.display = "none";
            thankYouMessage.style.display = "block";

            setTimeout(() => {
              thankYouMessage.classList.add("show");
            }, 50);
          }, 500);

          setTimeout(() => {
            resetForm();
          }, 5000);
        })
        .catch((error) => {
          hideButtonLoading(button);
          showError(error.message || "An error occurred. Please try again.");
        });

      function resetForm() {
        thankYouMessage.classList.remove("show");

        setTimeout(() => {
          thankYouMessage.style.display = "none";
          formWrapper.style.display = "block";
          formWrapper.classList.remove("fade-out");

          emailInput.value = "";
          hideError();
        }, 500);
      }
    });

    emailInput.addEventListener("input", function () {
      hideError();
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const customSectionsCheckbox = document.querySelector(
    'input[name="use_custom_sections"]'
  );
  const customSectionsOptions = document.getElementById(
    "custom-sections-options"
  );
  const sortableContainer = document.getElementById("page-sections-sortable");
  const sectionsOrderInput = document.getElementById("sections_order");
  const sectionCheckboxes = document.querySelectorAll(
    'input[name="page_sections[]"]'
  );

  if (
    !customSectionsCheckbox ||
    !customSectionsOptions ||
    !sortableContainer ||
    !sectionsOrderInput
  ) {
    return;
  }

  function toggleCustomSections(show) {
    if (show) {
      customSectionsOptions.style.display = "block";
      slideDown(customSectionsOptions);
    } else {
      slideUp(customSectionsOptions, function () {
        customSectionsOptions.style.display = "none";
      });
    }
  }

  function slideDown(element) {
    element.style.height = "0px";
    element.style.overflow = "hidden";
    element.style.transition = "height 0.3s ease";

    requestAnimationFrame(function () {
      element.style.height = element.scrollHeight + "px";

      element.addEventListener("transitionend", function onTransitionEnd() {
        element.removeEventListener("transitionend", onTransitionEnd);
        element.style.height = "";
        element.style.overflow = "";
        element.style.transition = "";
      });
    });
  }

  function slideUp(element, callback) {
    element.style.height = element.offsetHeight + "px";
    element.style.overflow = "hidden";
    element.style.transition = "height 0.3s ease";

    requestAnimationFrame(function () {
      element.style.height = "0px";

      element.addEventListener("transitionend", function onTransitionEnd() {
        element.removeEventListener("transitionend", onTransitionEnd);
        element.style.height = "";
        element.style.overflow = "";
        element.style.transition = "";
        if (callback) callback();
      });
    });
  }

  function updateSectionsOrder() {
    const sections = [];
    const sectionItems = sortableContainer.querySelectorAll(".section-item");

    sectionItems.forEach(function (item) {
      const checkbox = item.querySelector('input[type="checkbox"]');
      if (checkbox && checkbox.checked) {
        sections.push(item.dataset.section);
      }
    });

    const newValue = sections.join(",");
    sectionsOrderInput.value = newValue;
  }

  function makeElementsSortable() {
    let draggedElement = null;
    let draggedIndex = -1;

    const sectionItems = sortableContainer.querySelectorAll(".section-item");

    sectionItems.forEach(function (item, index) {
      item.setAttribute("draggable", "true");
      item.style.cursor = "move";

      item.addEventListener("dragstart", function (e) {
        draggedElement = this;
        draggedIndex = index;
        this.style.opacity = "0.5";
      });

      item.addEventListener("dragend", function (e) {
        this.style.opacity = "";
        draggedElement = null;
        draggedIndex = -1;
      });

      item.addEventListener("dragover", function (e) {
        e.preventDefault();
      });

      item.addEventListener("dragenter", function (e) {
        e.preventDefault();
        if (this !== draggedElement) {
          this.style.borderTop = "3px solid #0073aa";
        }
      });

      item.addEventListener("dragleave", function (e) {
        this.style.borderTop = "";
      });

      item.addEventListener("drop", function (e) {
        e.preventDefault();
        this.style.borderTop = "";

        if (this !== draggedElement && draggedElement) {
          const items = Array.from(sortableContainer.children);
          const currentIndex = items.indexOf(this);

          if (currentIndex > draggedIndex) {
            this.parentNode.insertBefore(draggedElement, this.nextSibling);
          } else {
            this.parentNode.insertBefore(draggedElement, this);
          }

          updateSectionsOrder();
        }
      });
    });
  }

  if (customSectionsCheckbox) {
    customSectionsCheckbox.addEventListener("change", function () {
      toggleCustomSections(this.checked);
    });
  }

  sectionCheckboxes.forEach(function (checkbox) {
    checkbox.addEventListener("change", updateSectionsOrder);
  });

  if (sortableContainer) {
    makeElementsSortable();
  }

  if (!sectionsOrderInput.value) {
    updateSectionsOrder();
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const anchorLinks = DOMCache.getAll('a[href^="#"]');

  anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));

      if (target) {
        e.preventDefault();

        const headerHeight =
          document.querySelector(".site-header")?.offsetHeight || 0;
        const targetPosition = target.offsetTop - headerHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", function () {
  if ("IntersectionObserver" in window) {
    const imageObserver = new IntersectionObserver(function (
      entries,
      observer
    ) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const img = entry.target;
          const src = img.getAttribute("data-src");

          if (src) {
            img.setAttribute("src", src);
            img.removeAttribute("data-src");
            img.classList.remove("lazy-load");
            observer.unobserve(img);
          }
        }
      });
    });

    const lazyImages = document.querySelectorAll("img[data-src]");
    lazyImages.forEach(function (img) {
      img.classList.add("lazy-load");
      imageObserver.observe(img);
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  let isUsingKeyboard = false;

  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      isUsingKeyboard = true;
      document.body.classList.add("keyboard-nav");
    }
  });

  document.addEventListener("mousedown", function () {
    isUsingKeyboard = false;
    document.body.classList.remove("keyboard-nav");
  });

  const skipLinks = document.querySelectorAll(".skip-link");
  skipLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.focus();
        target.scrollIntoView();
      }
    });
  });
});

let resizeTimeout;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(function () {
    window.dispatchEvent(new CustomEvent("optimizedResize"));
  }, 250);
});

document.addEventListener("DOMContentLoaded", function () {
  const contactForm = document.getElementById("contact-form");
  const thankYouMessage = document.getElementById("contact-thank-you");

  if (contactForm && thankYouMessage) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const nameField = document.getElementById("contact-name");
      const emailField = document.getElementById("contact-email");
      const messageField = document.getElementById("contact-message");
      const submitButton = contactForm.querySelector(".contact-button");

      if (
        !nameField.value.trim() ||
        !emailField.value.trim() ||
        !messageField.value.trim()
      ) {
        return false;
      }

      const originalButtonText = submitButton.textContent;
      submitButton.textContent = "Sending...";
      submitButton.disabled = true;

      setTimeout(function () {
        contactForm.style.display = "none";
        thankYouMessage.style.display = "block";

        setTimeout(function () {
          contactForm.reset();
          submitButton.textContent = originalButtonText;
          submitButton.disabled = false;

          setTimeout(function () {
            thankYouMessage.style.display = "none";
            contactForm.style.display = "block";
          }, 5000);
        }, 100);
      }, 1500);
    });

    const inputs = contactForm.querySelectorAll("input, textarea");
    inputs.forEach(function (input) {
      input.addEventListener("focus", function () {
        this.parentElement.classList.add("focused");
      });

      input.addEventListener("blur", function () {
        this.parentElement.classList.remove("focused");

        if (this.hasAttribute("required") && !this.value.trim()) {
          this.style.borderColor = "rgba(239, 68, 68, 0.5)";
        } else {
          this.style.borderColor = "";
        }
      });

      input.addEventListener("input", function () {
        if (
          this.style.borderColor === "rgba(239, 68, 68, 0.5)" &&
          this.value.trim()
        ) {
          this.style.borderColor = "";
        }
      });
    });
  }

  function initFadeInUpAnimations() {
    const fadeElements = DOMCache.getAll(".fade-in-up");

    if (!fadeElements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    fadeElements.forEach((element) => {
      observer.observe(element);
    });
  }

  initFadeInUpAnimations();
  initCookieBar();
});

function initCookieBar() {
  const cookieBar = DOMCache.get("#cookie-bar");
  const acceptBtn = DOMCache.get("#cookie-accept");
  const declineBtn = DOMCache.get("#cookie-decline");

  if (!cookieBar || !acceptBtn || !declineBtn) {
    return;
  }

  const COOKIE_NAME = "dynamic_theme_cookies_consent";
  const COOKIE_EXPIRES = 30; // days

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
  }

  function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  }

  function showCookieBar() {
    setTimeout(() => {
      cookieBar.classList.add("show");
    }, 1000);
  }

  function hideCookieBar() {
    cookieBar.classList.remove("show");
    setTimeout(() => {
      cookieBar.style.display = "none";
    }, 300);
  }

  function handleAccept() {
    setCookie(COOKIE_NAME, "accepted", COOKIE_EXPIRES);
    hideCookieBar();

    document.dispatchEvent(new CustomEvent("cookiesAccepted"));
  }

  function handleDecline() {
    setCookie(COOKIE_NAME, "declined", COOKIE_EXPIRES);
    hideCookieBar();

    document.dispatchEvent(new CustomEvent("cookiesDeclined"));
  }

  const consent = getCookie(COOKIE_NAME);
  if (!consent) {
    showCookieBar();
  } else {
    cookieBar.style.display = "none";
  }

  acceptBtn.addEventListener("click", handleAccept);
  declineBtn.addEventListener("click", handleDecline);

  acceptBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleAccept();
    }
  });

  declineBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleDecline();
    }
  });
}

function initAgeVerificationModal() {
  const ageModal = DOMCache.get("#age-verification-modal");
  if (!ageModal) return;

  const ageForm = DOMCache.get("#age-verification-form");
  const ageCheckbox1 = DOMCache.get("#age-checkbox-1");
  const ageCheckbox2 = DOMCache.get("#age-checkbox-2");
  const ageSubmitBtn = DOMCache.get("#age-modal-submit");
  const ageOverlay = ageModal.querySelector(".age-modal-overlay");

  const SESSION_STORAGE_KEY = "age_verification_session";

  function hasVerifiedAge() {
    // Check sessionStorage for current session
    if (sessionStorage.getItem(SESSION_STORAGE_KEY)) {
      return true;
    }
    return false;
  }

  function setAgeVerified() {
    sessionStorage.setItem(SESSION_STORAGE_KEY, "true");
  }

  function showAgeModal() {
    ageModal.style.display = "flex";
    document.body.style.overflow = "hidden";

    // Focus first checkbox for accessibility
    setTimeout(() => {
      if (ageCheckbox1) {
        ageCheckbox1.focus();
      }
    }, 100);
  }

  function hideAgeModal() {
    ageModal.style.display = "none";
    document.body.style.overflow = "";
  }

  function validateForm() {
    // Check if checkboxes exist and are checked
    const checkbox1Valid = !ageCheckbox1 || ageCheckbox1.checked;
    const checkbox2Valid = !ageCheckbox2 || ageCheckbox2.checked;

    // If no checkboxes exist at all, form is always valid
    const hasAnyCheckboxes = ageCheckbox1 || ageCheckbox2;
    const allValid = hasAnyCheckboxes ? (checkbox1Valid && checkbox2Valid) : true;

    if (ageSubmitBtn) {
      ageSubmitBtn.disabled = !allValid;
    }

    return allValid;
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    if (validateForm()) {
      setAgeVerified();
      hideAgeModal();
    }
  }

  function handleOverlayClick(e) {
    if (e.target === ageOverlay) {
      // Don't close modal on overlay click - user must verify age
      return;
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      // Don't close modal on Escape - user must verify age
      return;
    }

    // Tab trap within modal
    if (e.key === "Tab") {
      const focusableElements = ageModal.querySelectorAll(
        'input, button, [tabindex]:not([tabindex="-1"])'
      );

      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    }
  }

  // Check if modal should be shown
  if (!hasVerifiedAge()) {
    // Show modal after a short delay to ensure page is loaded
    setTimeout(() => {
      showAgeModal();
    }, 500);
  }

  // Event listeners
  if (ageForm) {
    ageForm.addEventListener("submit", handleFormSubmit);
  }

  if (ageCheckbox1) {
    ageCheckbox1.addEventListener("change", validateForm);
  }

  if (ageCheckbox2) {
    ageCheckbox2.addEventListener("change", validateForm);
  }

  if (ageOverlay) {
    ageOverlay.addEventListener("click", handleOverlayClick);
  }

  document.addEventListener("keydown", handleKeyDown);

  // Initial form validation
  validateForm();
}

// Initialize age verification modal when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  initAgeVerificationModal();
});
