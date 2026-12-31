/* =========================================
   SunPeak Solar — Basic Interactive Script
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Update footer year automatically
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Scroll progress bar & navbar shadow on scroll
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scrollProgress");

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 16);
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 3. Mobile navigation toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 4. Scroll-triggered reveal animations
  const revealItems = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  // 5. Animated number counters in stats strip
  const statNumbers = document.querySelectorAll(".stat-number");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }

    const duration = 1300;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const statsSection = document.querySelector(".stats-strip");
  if (statsSection && statNumbers.length > 0) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statNumbers.forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    statsObserver.observe(statsSection);
  }

  // 6. Interactive solar savings calculator
  const billRange = document.getElementById("billRange");
  const billDisplay = document.getElementById("billDisplay");
  const monthlySavingsEl = document.getElementById("monthlySavings");
  const annualSavingsEl = document.getElementById("annualSavings");
  const systemSizeEl = document.getElementById("systemSize");
  const lifetimeSavingsEl = document.getElementById("lifetimeSavings");
  const co2OffsetEl = document.getElementById("co2Offset");
  const sunButtons = document.querySelectorAll(".seg-btn");

  let savingsRate = 0.72; // default: Good sunlight

  const formatCurrency = (val) => `$${Math.round(val).toLocaleString()}`;

  const updateSliderFill = () => {
    if (!billRange) return;
    const min = Number(billRange.min);
    const max = Number(billRange.max);
    const val = Number(billRange.value);
    const pct = ((val - min) / (max - min)) * 100;
    billRange.style.background = `linear-gradient(to right, #f59e0b 0%, #f59e0b ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
  };

  const updateCalculator = () => {
    if (!billRange) return;
    const monthlyBill = Number(billRange.value);
    const monthlySavings = monthlyBill * savingsRate;
    const annualSavings = monthlySavings * 12;
    const lifetimeSavings = annualSavings * 25;

    // Rough residential rule of thumb: ~$0.16/kWh, ~1,400 kWh/yr per kW
    const annualKwh = (monthlyBill / 0.16) * 12;
    const offsetKwh = annualKwh * savingsRate;
    const recommendedKw = Math.max(2.5, (offsetKwh / 1400));
    const co2Tons = (offsetKwh * 0.000417); // EPA-style rough average metric tons per kWh

    billDisplay.textContent = formatCurrency(monthlyBill);
    monthlySavingsEl.textContent = formatCurrency(monthlySavings);
    annualSavingsEl.textContent = formatCurrency(annualSavings);
    lifetimeSavingsEl.textContent = formatCurrency(lifetimeSavings);
    systemSizeEl.textContent = `${recommendedKw.toFixed(1)} kW`;
    co2OffsetEl.textContent = `${co2Tons.toFixed(1)} tons`;

    updateSliderFill();
  };

  if (billRange) {
    billRange.addEventListener("input", updateCalculator);
    sunButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        sunButtons.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        savingsRate = Number(btn.dataset.sun || 0.72);
        updateCalculator();
      });
    });
    updateCalculator();
  }

  // 7. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!button || !answer) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      // Close other items for a clean single-open accordion
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove("open");
          const otherBtn = other.querySelector(".faq-question");
          const otherAns = other.querySelector(".faq-answer");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          if (otherAns) otherAns.style.maxHeight = null;
        }
      });

      item.classList.toggle("open", !isOpen);
      button.setAttribute("aria-expanded", String(!isOpen));
      answer.style.maxHeight = !isOpen ? `${answer.scrollHeight}px` : null;
    });
  });

  // 8. Static Quote Form Validation & Feedback
  const quoteForm = document.getElementById("quoteForm");
  const formFeedback = document.getElementById("formFeedback");

  if (quoteForm && formFeedback) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = quoteForm.fullName.value.trim();
      const email = quoteForm.email.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email) {
        formFeedback.textContent = "Please enter your name and email address.";
        formFeedback.className = "form-feedback error";
        return;
      }

      if (!emailPattern.test(email)) {
        formFeedback.textContent = "Please enter a valid email address.";
        formFeedback.className = "form-feedback error";
        return;
      }

      formFeedback.textContent = `Thanks, ${name}! Your demo quote request has been received.`;
      formFeedback.className = "form-feedback success";
      quoteForm.reset();
    });
  }
});
