(()=>{
  if (!document.querySelector('script[data-mo-analytics]')) {
    const analytics = document.createElement('script');
    analytics.src = '/analytics.js?v=1';
    analytics.dataset.moAnalytics = 'true';
    document.head.appendChild(analytics);
  }
  if (!document.querySelector('script[src^="seo.js"]')) {
    const seo = document.createElement('script');
    seo.src = 'seo.js?v=10';
    document.head.appendChild(seo);
  }
  document.querySelectorAll('link[rel="icon"]').forEach(link=>{link.href='/favicon-v2.png';link.type='image/png';link.sizes='512x512'});
  document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(link=>{link.href='/apple-touch-icon-v2.png';link.sizes='180x180'});
  const dealerAddress='Unit 104, 420 Des Meurons St, Winnipeg, MB R2H 2N9';
  const dealerMapUrl='https://share.google/PErWD86BbGRDqupQl';
  const dealerMapEmbed='https://www.google.com/maps?q=420+Des+Meurons+St,+Winnipeg,+MB+R2H+2N9&output=embed';
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid=/Android/i.test(navigator.userAgent);
  const nativeMapUrl=isIOS
    ? `maps://?address=${encodeURIComponent(dealerAddress)}`
    : isAndroid
      ? `geo:0,0?q=${encodeURIComponent(dealerAddress)}`
      : dealerMapUrl;
  function syncDealerAddress(root=document){
    root.querySelectorAll?.('.mobile-location').forEach(link=>{link.textContent='UNIT 104, 420 DES MEURONS ST, WINNIPEG';link.href=dealerMapUrl});
    root.querySelectorAll?.('.test-drive-contact .contact-value').forEach(element=>{if(/420\s+Des\s+Meurons/i.test(element.textContent||''))element.textContent=dealerAddress});
    root.querySelectorAll?.('.contact-list a[href*="google.com/maps"],.contact-list a[href*="share.google"]').forEach(link=>{link.href=dealerMapUrl;link.innerHTML='Unit 104, 420 Des Meurons St<br>Winnipeg, MB R2H 2N9'});
    root.querySelectorAll?.('iframe[title="M.O Motors location"]').forEach(frame=>{frame.src=dealerMapEmbed});
  }
  syncDealerAddress();
  new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)syncDealerAddress(node)}))).observe(document.body,{childList:true,subtree:true});

  document.querySelectorAll('.brand-wordmark').forEach(brand=>{
    brand.href='/';
    brand.innerHTML='<span class="site-logo-crop"><img src="mo-motors-logo.png?v=2" alt="M.O. Motors Certified Pre-Owned Vehicles" width="836" height="471"></span>';
  });
  document.querySelectorAll('.footer-wordmark').forEach(brand=>{
    brand.innerHTML='<span class="footer-logo-crop"><img src="mo-motors-logo.png?v=2" alt="M.O. Motors Certified Pre-Owned Vehicles" width="836" height="471"></span>';
  });

  document.querySelectorAll('.brand-tagline').forEach(tagline=>{tagline.textContent='CERTIFIED PRE-OWNED VEHICLES'});
  document.querySelectorAll('.hero-line .accent').forEach(accent=>{accent.textContent=accent.textContent.replace(/\./g,'')});

  // Keep the dealership's name, address, phone and important crawl paths
  // consistent on every public page. This also gives visitors a useful footer
  // on service and guide pages that previously ended abruptly.
  let siteFooter=document.querySelector('body > footer');
  if(!siteFooter){
    siteFooter=document.createElement('footer');
    document.body.appendChild(siteFooter);
  }
  siteFooter.classList.add('site-footer');
  siteFooter.innerHTML=`
    <div class="site-footer-brand">
      <a class="footer-wordmark" href="/" aria-label="M.O. Motors home">
        <span class="footer-brand-name"><span class="footer-brand-accent">M.O.</span><span class="footer-brand-main">MOTORS</span></span>
        <span class="footer-brand-tagline">CERTIFIED PRE-OWNED VEHICLES</span>
      </a>
      <p>Affordable used cars, SUVs, trucks and vans in Winnipeg.</p>
    </div>
    <div class="site-footer-contact">
      <strong>M.O. Motors</strong>
      <a href="${dealerMapUrl}" target="_blank" rel="noopener">Unit 104, 420 Des Meurons St<br>Winnipeg, MB R2H 2N9</a>
      <a href="tel:+12049634462">204-963-4462</a>
      <span>Monday–Saturday: 12 PM–6 PM</span>
    </div>
    <nav class="site-footer-links" aria-label="Footer navigation">
      <a href="inventory.html">Used Vehicle Inventory</a>
      <a href="used-cars-under-10000-winnipeg.html">Vehicles Under $10,000</a>
      <a href="affordable-used-cars-winnipeg.html">Affordable Used Cars</a>
      <a href="winter-beaters-winnipeg.html">Winter Beaters</a>
      <a href="pre-approval.html">Financing Pre-Approval</a>
      <a href="trade-in.html">Sell or Trade Your Car</a>
      <a href="/booking">Book a Test Drive</a>
      <a href="contact.html">Contact &amp; Directions</a>
      <a href="used-car-buying-guide-winnipeg.html">Winnipeg Buying Guide</a>
    </nav>
    <div class="site-footer-social">
      <a href="https://www.facebook.com/profile.php?id=61595889765047" target="_blank" rel="noopener">Facebook</a>
      <a href="https://www.instagram.com/Momotorswpg" target="_blank" rel="noopener">Instagram</a>
      <a href="review.html">Leave a Review</a>
      <small>© ${new Date().getFullYear()} M.O. Motors</small>
    </div>`;

  const nav=document.getElementById('nav');
  const menuBtn=document.getElementById('menuBtn');
  if(nav){
    nav.innerHTML=`<div class="finance-dropdown"><button type="button" class="finance-dropdown-toggle" aria-expanded="false">Inventory</button><div class="finance-dropdown-menu"><a href="inventory.html">Browse Inventory</a><a href="vehicle-sourcing.html">Find a Vehicle for Me</a></div></div><div class="finance-dropdown"><button type="button" class="finance-dropdown-toggle" aria-expanded="false">Financing</button><div class="finance-dropdown-menu"><a href="pre-approval.html">Get Pre-Approved</a><a href="payment-estimator.html">Payment Estimator</a></div></div><a href="warranty.html">Warranty</a><div class="finance-dropdown"><button type="button" class="finance-dropdown-toggle" aria-expanded="false">Trade-In</button><div class="finance-dropdown-menu"><a href="trade-in.html?intent=trade">Trade In Your Vehicle</a><a href="trade-in.html?intent=sell">Sell Your Vehicle</a><a href="trade-in.html?intent=consign">Consign Your Vehicle</a></div></div><a href="service-repairs.html">Services &amp; Repairs</a><a href="contact.html">Contact</a><a class="nav-cta" href="/booking">Book a Test Drive</a>`;
    nav.addEventListener('click',event=>{const link=event.target.closest('a[href*="trade-in.html?intent="]');if(!link||link.hasAttribute('data-trade-appraisal'))return;event.preventDefault();event.stopImmediatePropagation();location.assign(link.href)},true);
  }

  if(menuBtn&&nav){
    menuBtn.addEventListener('click',()=>{
      const open=nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded',String(open));
      menuBtn.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    });

    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded','false');
      menuBtn.setAttribute('aria-label','Open navigation');
    }));
  }

  document.querySelectorAll('.finance-dropdown-toggle').forEach(button=>button.addEventListener('click',()=>{
    const menu=button.closest('.finance-dropdown');
    const open=menu?.classList.toggle('open')||false;
    button.setAttribute('aria-expanded',String(open));
  }));

  const mobileActionBar=document.createElement('nav');
  mobileActionBar.className='mobile-action-bar';
  mobileActionBar.setAttribute('aria-label','Quick contact actions');
  mobileActionBar.innerHTML=`
    <a href="tel:+12049634462" aria-label="Call M.O Motors">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6.6 3.7 9.1 3l2 4.1-2.1 1.7a15.3 15.3 0 0 0 6.2 6.2l1.7-2.1 4.1 2-.7 2.5a2.1 2.1 0 0 1-2.1 1.6C10.9 18.3 5.7 13.1 5 5.8a2.1 2.1 0 0 1 1.6-2.1Z"/></svg>
      <span>Call</span>
    </a>
    <a href="${nativeMapUrl}" aria-label="Get directions to M.O Motors">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11A7 7 0 1 0 5 10c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>
      <span>Directions</span>
    </a>
    <a class="mobile-action-primary" href="sms:+12049634462" aria-label="Text us about this vehicle">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5Z"/><circle cx="8.5" cy="9.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor" stroke="none"/></svg>
      <span>Text Us</span>
    </a>`;
  document.body.appendChild(mobileActionBar);
  if (/\/vehicle(?:\.html)?\/?$/.test(location.pathname)) {
    const action = mobileActionBar.querySelector('.mobile-action-primary');
    action.querySelector('span').textContent = 'Text Us';
    action.setAttribute('aria-label', 'Text M.O. Motors about this vehicle');
    action.addEventListener('click', event => {
      event.preventDefault();
      const title = document.querySelector('.detail-title, [data-listing-summary] h1, .detail-info h1')?.textContent.trim();
      const message = title ? `Hi is the ${title} still available?` : 'Hi is this vehicle still available?';
      const separator = isIOS ? '&' : '?';
      const scheme = isIOS ? 'sms://' : 'sms:';
      location.href = `${scheme}+12049634462${separator}body=${encodeURIComponent(message)}`;
    });
    action.href = 'sms:+12049634462';
  }

  const style=document.createElement('style');
  style.textContent=`
    .site-footer{display:grid;grid-template-columns:1.25fr 1fr 1fr .75fr;gap:38px;align-items:start;padding:48px 8%;background:#101114;color:#b9bbc1}
    .site-footer>div,.site-footer nav{display:flex;flex-direction:column;align-items:flex-start;gap:10px}
    .site-footer p,.site-footer small{margin:4px 0 0;font-size:12px;line-height:1.6}
    .site-footer strong{color:#fff;font-size:13px}
    .site-footer a{color:#fff;text-decoration:none;font-size:12px;line-height:1.55}
    .site-footer a:hover,.site-footer a:focus{color:#ff4a4f}
    .site-footer .footer-wordmark{margin-bottom:8px}
    .mobile-action-bar{display:none}
    @media(max-width:900px){.site-footer{grid-template-columns:1fr 1fr}}
    @media(max-width:560px){
      .site-footer{grid-template-columns:1fr;gap:28px;padding:42px 7% 92px}
      body{padding-bottom:calc(70px + env(safe-area-inset-bottom))}
      .mobile-action-bar{
        position:fixed;
        z-index:1000;
        right:0;
        bottom:0;
        left:0;
        display:grid;
        grid-template-columns:.8fr 1fr 1.55fr;
        min-height:64px;
        padding-bottom:env(safe-area-inset-bottom);
        border-top:1px solid #32343a;
        background:#111216;
        box-shadow:0 -8px 24px rgba(0,0,0,.2);
      }
      .mobile-action-bar a{
        display:flex;
        min-width:0;
        align-items:center;
        justify-content:center;
        gap:7px;
        padding:12px 6px;
        color:#fff;
        font-size:11px;
        font-weight:800;
        line-height:1.1;
        text-align:center;
        text-decoration:none;
        text-transform:uppercase;
        letter-spacing:.25px;
      }
      .mobile-action-bar a+a{border-left:1px solid #32343a}
      .mobile-action-bar svg{
        width:18px;
        height:18px;
        flex:0 0 auto;
        fill:none;
        stroke:currentColor;
        stroke-width:1.9;
        stroke-linecap:round;
        stroke-linejoin:round;
      }
      .mobile-action-bar .mobile-action-primary{
        border-left:0;
        background:#d71920;
      }
      .site-header .main-nav{
        position:relative!important;
        z-index:50!important;
      }
      .site-header .menu-btn{
        display:block!important;
        position:relative!important;
        z-index:201!important;
        cursor:pointer!important;
        pointer-events:auto!important;
      }
      .site-header #nav.page-nav{
        display:none!important;
        position:absolute!important;
        left:0!important;
        right:0!important;
        top:100%!important;
        z-index:200!important;
        width:100%!important;
        margin:0!important;
        background:#090a0d!important;
        padding:22px 7%!important;
        flex-direction:column!important;
        align-items:flex-start!important;
        gap:18px!important;
        box-shadow:0 12px 24px rgba(0,0,0,.35)!important;
      }
      .site-header #nav.page-nav.open{
        display:flex!important;
      }
      .site-header #nav.page-nav.open a,
      .site-header #nav.page-nav.open .finance-dropdown-toggle{
        color:#fff!important;
      }
      .site-header #nav.page-nav.open .nav-cta{
        width:100%!important;
        text-align:center!important;
      }
      .site-header .finance-dropdown-menu{
        position:static!important;
        display:none!important;
      }
      .site-header .finance-dropdown.open .finance-dropdown-menu{
        display:flex!important;
        flex-direction:column!important;
        gap:10px!important;
        padding:10px 0 0 14px!important;
      }
      .site-header #nav.page-nav.open .finance-dropdown{width:100%!important}
    }
  `;
  document.head.appendChild(style);

  // Give service pages clear, search-focused headings without changing their forms.
  const searchPageCopy = {
    "payment-estimator.html": ["Used car payment calculator.", "Estimate payments for a used vehicle in Winnipeg by adjusting the price, down payment, trade-in, financing fee, warranty, rate and term. Estimates are for illustration only and are not a financing offer."],
    "pre-approval.html": ["Used vehicle financing pre-approval.", "Apply online for used vehicle financing in Winnipeg. Complete one secure application and the M.O Motors team will contact you about available financing options."],
    "warranty.html": ["Used vehicle warranty options.", "Compare optional used vehicle protection plans in Winnipeg, from essential powertrain coverage to comprehensive and electric-vehicle options. We’ll help you understand what your vehicle qualifies for."],
    "vehicle-sourcing.html": ["Winnipeg used vehicle sourcing.", "Tell us the vehicle, budget and features you want. M.O Motors will search its dealership and auction network for suitable used vehicles."],
    "referral.html": ["Customer referral rewards.", "Know someone shopping for a used vehicle in Winnipeg? Register the referral so our team can connect the purchase to you and confirm the reward after a completed sale."]
  };
  const pageName = location.pathname.split("/").pop() || "index.html";
  const improvedCopy = searchPageCopy[pageName];
  if (improvedCopy) {
    const heroHeading = document.querySelector("main h1");
    const heroIntro = heroHeading?.nextElementSibling;
    if (heroHeading) heroHeading.textContent = improvedCopy[0];
    if (heroIntro?.tagName === "P") heroIntro.textContent = improvedCopy[1];
  }

  // These two standalone pages predate the shared SEO loader.
  if (["vehicle-sourcing.html", "referral.html"].includes(pageName) && typeof window.updateVehicleSeo !== "function") {
    const seoLoader = document.createElement("script");
    seoLoader.src = "seo.js?v=8";
    document.head.appendChild(seoLoader);
  }
})();
