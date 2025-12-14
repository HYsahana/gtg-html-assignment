document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const overlay = document.getElementById("menuOverlay");

  const searchBtn = document.getElementById("searchBtn");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = document.getElementById("searchInput");

  /* MOBILE MENU */
  if (menuBtn && mobileNav && overlay) {
    menuBtn.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
      overlay.classList.toggle("show");
      if (searchPanel) searchPanel.classList.remove("open");
    });

    overlay.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      overlay.classList.remove("show");
      if (searchPanel) searchPanel.classList.remove("open");
    });
  }

  /* SEARCH */
  if (searchBtn && searchPanel) {
    searchBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      searchPanel.classList.toggle("open");

      // close menu if open
      if (mobileNav) mobileNav.classList.remove("open");
      if (overlay) overlay.classList.remove("show");

      if (searchPanel.classList.contains("open") && searchInput) {
        searchInput.focus();
      }
    });

    // click outside closes
    document.addEventListener("click", () => {
      searchPanel.classList.remove("open");
    });

    // clicking inside search shouldn't close it
    searchPanel.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  }
});



  /* ========== PRODUCT GALLERY ========== */
const images = [
  "assets/hero-bottle.png",
  "assets/collection1.jpg",
  "assets/collection2.jpg",
  "assets/collection3.jpg",
  "assets/collection4.jpg",
  "assets/collection1.jpg",
  "assets/collection2.jpg",
  "assets/collection3.jpg"
];
 current = 0;

  const mainImg = document.getElementById("mainImg");
  const dotsWrap = document.getElementById("dots");
  const thumbsWrap = document.getElementById("thumbs");

  function renderDots(){
    if(!dotsWrap) return;
    dotsWrap.innerHTML = images.map((_, i) =>
      `<button type="button" class="${i===current ? "is-active": ""}" data-dot="${i}" aria-label="Go to image ${i+1}"></button>`
    ).join("");
  }

  function setActiveThumb(){
    if(!thumbsWrap) return;
    thumbsWrap.querySelectorAll(".thumb").forEach(btn=>{
      btn.classList.toggle("is-active", Number(btn.dataset.index) === current);
    });
  }

  function showImage(i){
    current = (i + images.length) % images.length;
    if(mainImg) mainImg.src = images[current];
    renderDots();
    setActiveThumb();
  }

  document.querySelector(".g-arrow.left")?.addEventListener("click", ()=> showImage(current-1));
  document.querySelector(".g-arrow.right")?.addEventListener("click", ()=> showImage(current+1));

  dotsWrap?.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-dot]");
    if(!btn) return;
    showImage(Number(btn.dataset.dot));
  });

  thumbsWrap?.addEventListener("click", (e)=>{
    const btn = e.target.closest(".thumb");
    if(!btn) return;
    showImage(Number(btn.dataset.index));
  });

  showImage(0);

  /* ========== SUBSCRIPTION EXPAND/COLLAPSE + CART LINK ========== */
  const addToCart = document.getElementById("addToCart");

  function togglePanels(){
    const purchase = document.querySelector('input[name="purchase"]:checked')?.value || "single";
    const singlePanel = document.querySelector('[data-panel="single"]');
    const doublePanel = document.querySelector('[data-panel="double"]');

    if(singlePanel && doublePanel){
      singlePanel.hidden = (purchase !== "single");
      doublePanel.hidden = (purchase !== "double");
    }
  }

  function updateCartLink(){
    const purchase = document.querySelector('input[name="purchase"]:checked')?.value || "single";

    let url = "https://example.com/cart?";
    if(purchase === "single"){
      const f = document.querySelector('input[name="fragrance"]:checked')?.value || "original";
      url += `purchase=single&fragrance=${encodeURIComponent(f)}`;
    } else {
      const f1 = document.querySelector('input[name="fragrance1"]:checked')?.value || "original";
      const f2 = document.querySelector('input[name="fragrance2"]:checked')?.value || "original";
      url += `purchase=double&fragrance1=${encodeURIComponent(f1)}&fragrance2=${encodeURIComponent(f2)}`;
    }

    if(addToCart) addToCart.href = url;
  }

  document.addEventListener("change", (e)=>{
    if(
      e.target.matches('input[name="purchase"]') ||
      e.target.matches('input[name="fragrance"]') ||
      e.target.matches('input[name="fragrance1"]') ||
      e.target.matches('input[name="fragrance2"]')
    ){
      togglePanels();
      updateCartLink();
    }
  });

  togglePanels();
  updateCartLink();
/* ========== OUR COLLECTION ACCORDION ========== */
(function initAccordion(){
  const acc = document.getElementById("collectionAcc");
  if(!acc) return;

  acc.addEventListener("click", (e) => {
    const btn = e.target.closest(".acc-btn");
    if(!btn) return;

    const item = btn.closest(".acc-item");
    const panel = item.querySelector(".acc-panel");

    // close others (match figma: only 1 open)
    acc.querySelectorAll(".acc-item").forEach(other => {
      if(other !== item){
        other.classList.remove("is-open");
        const b = other.querySelector(".acc-btn");
        const p = other.querySelector(".acc-panel");
        b?.setAttribute("aria-expanded","false");
        const ic = other.querySelector(".acc-icon");
        if(ic) ic.textContent = "+";
        if(p) p.hidden = true;
      }
    });

    const isOpen = item.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    const icon = item.querySelector(".acc-icon");
    if(icon) icon.textContent = isOpen ? "–" : "+";
    if(panel) panel.hidden = !isOpen;
  });
})();


/* ========== PERCENT COUNT UP (IntersectionObserver) ========== */
(function initCountUp(){
  const strip = document.getElementById("percentStrip");
  if(!strip) return;

  const nums = [...strip.querySelectorAll(".pnum")];
  let started = false;

  function animate(el, target, duration = 900){
    const start = performance.now();
    function tick(now){
      const p = Math.min((now - start) / duration, 1);
      const val = Math.floor(target * p);
      el.textContent = val;
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if(entry.isIntersecting && !started){
      started = true;
      nums.forEach(n => {
        const t = Number(n.dataset.target || 0);
        animate(n, t);
      });
      io.disconnect();
    }
  }, { threshold: 0.35 });

  io.observe(strip);
})();


// FOOTER NEWSLETTER (dummy submit)
document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  // dummy action (you can replace later)
  alert("Subscribed! (dummy)");
});
