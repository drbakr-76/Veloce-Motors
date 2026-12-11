// VELOCE MOTORS — shared navigation, interactions and prototype logic
const navTarget = document.getElementById("site-nav");
const footerTarget = document.getElementById("site-footer");
const currentPage = location.pathname.split("/").pop() || "index.html";

if (navTarget) {
  navTarget.innerHTML = `
  <nav class="navbar navbar-expand-lg veloce-nav fixed-top">
    <div class="container">
      <a class="navbar-brand brand" href="index.html" aria-label="Veloce Motors home"><span class="brand-mark"><svg viewBox="0 0 38 30" aria-hidden="true"><path d="M2 23 14 4h8L10 23H2Zm13 0L27 4h8L23 23h-8Zm8 0 5-8h8l-5 8h-8Z" fill="currentColor"/></svg></span><span>VELOCE<small>MOTORS</small></span></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="mainNav"><ul class="navbar-nav mx-auto">
        <li class="nav-item"><a class="nav-link ${currentPage==='explore.html'?'active':''}" href="explore.html">Explore</a></li>
        <li class="nav-item"><a class="nav-link ${currentPage==='technology.html'?'active':''}" href="technology.html">Technology</a></li>
        <li class="nav-item"><a class="nav-link ${currentPage==='technology.html'?'active':''}" href="technology.html#charging">Charging</a></li>
        <li class="nav-item"><a class="nav-link ${currentPage==='about.html'?'active':''}" href="about.html">Our Story</a></li>
      </ul><div class="nav-actions"><a href="explore.html" class="nav-explore">Explore the lineup</a><a href="test-drive.html" class="btn btn-lime btn-sm">Book a test drive <i class="bi bi-arrow-up-right"></i></a></div></div>
    </div>
  </nav>`;
}
if (footerTarget) {
  footerTarget.innerHTML = `<footer class="site-footer"><div class="container"><div class="row gy-5"><div class="col-lg-4"><a class="brand footer-brand" href="index.html"><span class="brand-mark"><svg viewBox="0 0 38 30"><path d="M2 23 14 4h8L10 23H2Zm13 0L27 4h8L23 23h-8Zm8 0 5-8h8l-5 8h-8Z" fill="currentColor"/></svg></span><span>VELOCE<small>MOTORS</small></span></a><p class="muted mt-4">Electric by nature.<br>Extraordinary by design.</p></div><div class="col-6 col-lg-2"><p class="footer-heading">EXPLORE</p><a href="explore.html">Vehicle lineup</a><a href="range.html">Range calculator</a><a href="test-drive.html">Test drive</a></div><div class="col-6 col-lg-2"><p class="footer-heading">DISCOVER</p><a href="technology.html">Technology</a><a href="technology.html#charging">Charging</a><a href="about.html">Our story</a></div><div class="col-lg-4"><p class="footer-heading">STAY IN THE CURRENT</p><p class="muted small">Get occasional updates from Veloce Motors.</p><form class="newsletter-form" id="newsletterForm"><input type="email" class="form-control" placeholder="Email address" aria-label="Email address" required><button aria-label="Subscribe"><i class="bi bi-arrow-right"></i></button></form><p class="newsletter-message fine-print" aria-live="polite"></p><div class="social-links"><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a><a href="#" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a><a href="#" aria-label="YouTube"><i class="bi bi-youtube"></i></a></div></div></div><hr class="line mt-5"><div class="footer-bottom"><span>© 2026 VELOCE MOTORS. CONCEPT BRAND.</span><div><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></div><span>BUILT FOR WHAT'S NEXT.</span></div></div></footer>`;
}

const nav = document.querySelector(".veloce-nav");
const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 30);
window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

const revealObserver = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
}), {threshold:.12}) : null;
document.querySelectorAll(".reveal").forEach(el => revealObserver ? revealObserver.observe(el) : el.classList.add("is-visible"));

document.querySelectorAll(".newsletter-form").forEach(form => form.addEventListener("submit", e => {
  e.preventDefault(); form.nextElementSibling.textContent = "Thanks — you're on the list (demo)."; form.reset();
}));

// Range calculator model: rated concept efficiency = 82 kWh / 620 km.
const distance = document.getElementById("distance");
if (distance) {
  let style="Eco", condition="Mixed";
  const styleFactor={Eco:.88,Normal:1,Sport:1.22};
  const conditionFactor={City:.92,Highway:1.16,Mixed:1};
  function calculate() {
    const km=Number(distance.value);
    const consumption=(82/620*100)*styleFactor[style]*conditionFactor[condition];
    const energy=km*consumption/100, used=energy/82*100, remaining=Math.max(0,100-used), range=82/(consumption/100);
    document.getElementById("distanceValue").textContent=km;
    document.getElementById("energyUsed").textContent=energy.toFixed(1);
    document.getElementById("batteryUsed").textContent=Math.min(100,Math.round(used));
    document.getElementById("batteryBar").style.width=Math.min(100,used)+"%";
    document.getElementById("remainingText").textContent=Math.round(remaining)+"% remaining";
    document.getElementById("consumption").textContent=consumption.toFixed(1)+" kWh / 100 km";
    document.getElementById("remainingRange").textContent=Math.max(0,Math.round(range-km))+" km";
    const status=document.getElementById("journeyStatus");
    if (used<=100) {status.className="journey-status";status.innerHTML='<i class="bi bi-check-circle"></i><span>This journey is within the estimated available range.</span>';}
    else {status.className="journey-status warning";status.innerHTML='<i class="bi bi-exclamation-circle"></i><span>This journey exceeds one full charge. A charging stop is estimated to be required.</span>';}
  }
  distance.addEventListener("input",calculate);
  document.querySelectorAll("#styleChoices .choice").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#styleChoices .choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");style=b.dataset.value;calculate();}));
  document.querySelectorAll("#conditionChoices .choice").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#conditionChoices .choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");condition=b.dataset.value;calculate();}));
  calculate();
}

// Test-drive form — frontend-only demo; no server submission.
const bookingForm=document.getElementById("bookingForm");
if (bookingForm) {
  const dateInput=document.getElementById("date");
  const modelSelect=document.getElementById("vehicleModel");
  const requestedModel=new URLSearchParams(location.search).get("model");
  if (["V1","S1","X1","GT"].includes(requestedModel)) modelSelect.value=requestedModel;
  const today=new Date(); dateInput.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().split("T")[0];
  bookingForm.addEventListener("submit",e=>{
    e.preventDefault(); let valid=true;
    bookingForm.querySelectorAll("input[required],select[required]").forEach(input=>{
      const ok=input.checkValidity() && (input.type!=="date" || input.value>=dateInput.min);
      input.classList.toggle("is-invalid",!ok); if(!ok) valid=false;
    });
    if(!valid) return;
    const data={model:modelSelect.value,name:document.getElementById("fullName").value,email:document.getElementById("email").value,phone:document.getElementById("phone").value,location:document.getElementById("location").value,date:dateInput.value,time:document.getElementById("time").value,message:document.getElementById("message").value};
    const submit=document.getElementById("bookingSubmit");submit.disabled=true;submit.innerHTML='<span class="spinner-border spinner-border-sm me-2"></span>Processing request…';
    setTimeout(()=>{
      sessionStorage.setItem("veloceBooking",JSON.stringify(data));
      document.getElementById("bookingFormWrap").classList.add("d-none");
      const conf=document.getElementById("bookingConfirmation");conf.classList.remove("d-none");
      document.getElementById("confirmationSummary").innerHTML=`<div><span>Model</span><strong>${escapeHTML(data.model)}</strong></div><div><span>Name</span><strong>${escapeHTML(data.name)}</strong></div><div><span>Location</span><strong>${escapeHTML(data.location)}</strong></div><div><span>Date & time</span><strong>${escapeHTML(data.date)} · ${escapeHTML(data.time)}</strong></div><div><span>Email</span><strong>${escapeHTML(data.email)}</strong></div>`;
    },850);
  });
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

// Fetch decorative backgrounds shortly before they enter the viewport.
const lazyBackgrounds = document.querySelectorAll('[data-lazy-bg]');
if ('IntersectionObserver' in window) {
  const backgroundObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('bg-ready');
        backgroundObserver.unobserve(entry.target);
      }
    });
  }, {rootMargin: '400px 0px'});
  lazyBackgrounds.forEach(element => backgroundObserver.observe(element));
}
