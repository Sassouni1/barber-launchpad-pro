import { normalizedWebUrl, parseGuidedServices, type GuidedWebsiteAnswers } from './guidedWebsite';
import { template2ServiceContent } from './template2ServiceCatalog';
import { limitServiceDescription } from './serviceDescription';

const salonAddress = '4124 Colonel Glenn Hwy, Dayton, OH 45431';
const salonName = 'Tavernier’s Salon & Spa';
const facebookUrl = 'https://www.facebook.com/hollie.fuentes/photos';

const serviceContent: Record<string, { catalogName?: string; description?: string; image: string }> = {
  "men's cuts": { catalogName: 'mens cuts', image: 'mens-cuts.png' },
  'kids cuts': { image: 'kids-cuts.png' },
  beards: { image: 'beards.webp' },
  'facial waxing': { image: 'facial-waxing.jpg' },
  balayage: { image: 'balayage.jpg' },
  'hair color': { catalogName: 'color', image: 'color.png' },
  'partial highlights': {
    image: 'highlights.png',
    description: 'Add brightness around your face, part, and crown with highlights placed where they make the most impact. A partial service refreshes your look while keeping the rest of your color natural.',
  },
  "women's cuts": { catalogName: 'haircuts and trims', image: 'https://ynooatjtgstgwfssnira.supabase.co/storage/v1/object/sign/website-assets/c133a7dd-ab6f-4c0b-af79-68b81c1c20db/hollie-womens-cut-20261201.webp?token=eyJraWQiOiI4NjNlZWVlOS0xNmE1LTQ3ZTYtYTZlMy1mMzFhY2QwODY4ZDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ3ZWJzaXRlLWFzc2V0cy9jMTMzYTdkZC1hYjZmLTRjMGItYWY3OS02OGI4MWMxYzIwZGIvaG9sbGllLXdvbWVucy1jdXQtMjAyNjEyMDEud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTYxNTc1NTUsImV4cCI6MjExMTUxNzU1NX0.aFd9-_G0Yr64l6gGaRZvtqFDYTp4uEZKXjZBXaJn2eM' },
  'full highlights': {
    image: 'halos.webp',
    description: 'Bring dimension throughout your hair with highlights from crown to underneath. Choose a soft blend or brighter contrast, then finish with a tone that suits your cut and natural color.',
  },
  'deep conditioning & scalp treatments': {
    image: 'assets/hollie-scalp-treatment.png',
    description: 'Give your hair and scalp some focused care. Hollie can discuss conditioning and scalp treatment options for your needs, then help you choose the right next step.',
  },
  'corrective color': {
    image: 'assets/color.webp',
    description: 'Corrective color starts with a close look at your current shade, hair history, and desired result. Hollie can discuss a plan to even out tone or change unwanted color.',
  },
};

const featuredServiceNames = [
  "men's cuts", "women's cuts", 'hair color', 'balayage',
  'full highlights', 'deep conditioning & scalp treatments',
];

export function personalizedHollieStylistHtml(
  html: string,
  baseUrl: string,
  answers: GuidedWebsiteAnswers,
  page: 'home' | 'hair',
  siteRoot?: string,
  serviceDetails: Array<{ name: string; description?: string }> = [],
) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  if (page === 'home') {
    const style = doc.querySelector<HTMLStyleElement>('#hollie-womens-cut-fit') || doc.createElement('style');
    style.id = 'hollie-womens-cut-fit';
    style.textContent = `.service-card img[alt="Illustrative photo for Women's Cuts"] { height:auto; aspect-ratio:auto; object-fit:contain; } @media (max-width:900px) { .meet-copy h2 { font-size:36px; line-height:1.08; margin-bottom:24px; } }`;
    if (!style.isConnected) doc.head.append(style);
    const heroStyle = doc.querySelector<HTMLStyleElement>('#hollie-hero-mobile-spacing') || doc.createElement('style');
    heroStyle.id = 'hollie-hero-mobile-spacing';
    heroStyle.textContent = '@media (max-width:900px) { .hero { min-height:0; } .hero-content { padding-bottom:50px; } }';
    if (!heroStyle.isConnected) doc.head.append(heroStyle);
  }
  const name = answers.businessName.trim() || 'Hair By Hollie';
  const owner = answers.ownerName.trim() || 'Hollie Fuentes';
  const city = answers.city.trim() || 'Dayton, OH';
  const phone = answers.phone.trim();
  const digits = phone.replace(/\D/g, '');
  const displayPhone = digits.length === 11 && digits.startsWith('1')
    ? `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
    : digits.length === 10 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : phone;
  const bookingUrl = answers.hasBookingApp ? normalizedWebUrl(answers.bookingUrl) : null;
  const bookingHref = bookingUrl || `tel:${digits}`;
  const hairHref = siteRoot ? `${siteRoot}hair-loss-solutions/` : '#';

  const setText = (selector: string, text: string) => {
    const node = doc.querySelector(selector);
    if (node) node.textContent = text;
  };
  doc.title = page === 'home' ? `${name} | ${city}` : `Hair Loss Solutions | ${name}`;
  doc.querySelector('meta[name="description"]')?.setAttribute('content',
    page === 'home' ? `${name} at ${salonName} in ${city}. Haircuts, color, highlights, balayage, and more.`
      : `Ask ${owner} about hair systems in ${city}.`);
  doc.querySelectorAll<HTMLLinkElement | HTMLImageElement>('link[href], img[src]').forEach(node => {
    const attr = node.hasAttribute('href') ? 'href' : 'src';
    const value = node.getAttribute(attr) || '';
    if (value && !/^(https?:|data:|#)/i.test(value)) node.setAttribute(attr, new URL(value, baseUrl).href);
  });
  doc.querySelectorAll<HTMLImageElement>('.brand-logo, footer img').forEach(img => {
    const isHeaderLogo = img.classList.contains('brand-logo');
    const wordmark = doc.createElement(isHeaderLogo ? 'a' : 'span');
    wordmark.className = 'hollie-wordmark';
    wordmark.textContent = name;
    if (isHeaderLogo) {
      (wordmark as HTMLAnchorElement).href = siteRoot || '#';
      if (!siteRoot) (wordmark as HTMLAnchorElement).dataset.guidedPage = '/';
      (wordmark as HTMLAnchorElement).setAttribute('aria-label', `${name} home`);
    }
    img.replaceWith(wordmark);
  });
  doc.querySelectorAll<HTMLAnchorElement>('a[href="../hair-system-template/index.html"]').forEach(link => {
    link.href = hairHref;
    if (!siteRoot) link.dataset.guidedPage = '/hair-loss-solutions/';
  });
  doc.querySelectorAll<HTMLAnchorElement>('a[href="index.html"]').forEach(link => {
    link.href = siteRoot || '#';
    if (!siteRoot) link.dataset.guidedPage = '/';
  });
  doc.querySelectorAll<HTMLAnchorElement>('a.gold-button').forEach(link => {
    if (/appointment|consultation/i.test(link.textContent || '')) {
      link.href = bookingHref;
      if (bookingUrl) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    }
  });
  doc.querySelectorAll<HTMLAnchorElement>('a[href^="tel:"]').forEach(link => {
    link.href = bookingHref;
    if (bookingUrl) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  });
  setText('footer p', `${name} · ${city}`);
  const footer = doc.querySelector('footer');
  if (footer) {
    const social = doc.createElement('a');
    social.href = facebookUrl;
    social.textContent = 'Facebook';
    social.target = '_blank';
    social.rel = 'noopener noreferrer';
    footer.append(social);
  }

  if (page === 'home') {
    setText('.hero-script', name);
    setText('.hero h1', `THE GO-TO STYLIST IN ${city.toUpperCase()}`);
    setText('.hero .eyebrow', 'CUTS, COLOR & STYLE FOR EVERY AGE');
    setText('.philosophy-script', `The ${name} Philosophy`);
    const philosophy = doc.querySelector('.philosophy-copy');
    if (philosophy) {
      philosophy.replaceChildren();
      for (const copy of [
        `At ${name}, ${owner} offers haircuts, color, highlights, balayage, and personal care for men, women, and kids.`,
        `Visit her private suite at ${salonName} in ${city}. Call to discuss the right service and plan your appointment.`,
      ]) { const p = doc.createElement('p'); p.textContent = copy; philosophy.append(p); }
    }
    const cards = doc.querySelector('.cards');
    if (cards) {
      cards.replaceChildren();
      const offered = parseGuidedServices(answers.services);
      const featured = featuredServiceNames
        .map(name => offered.find(service => service.name.toLowerCase() === name))
        .filter((service): service is (typeof offered)[number] => !!service);
      for (const service of [...featured, ...offered.filter(service => !featured.includes(service))].slice(0, 6)) {
        const content = serviceContent[service.name.toLowerCase()];
        const savedDescription = serviceDetails.find(item => item.name.trim().toLowerCase() === service.name.toLowerCase())?.description;
        const article = doc.createElement('article');
        article.className = 'service-card';
        const image = doc.createElement('img');
        image.src = content?.image?.startsWith('http')
          ? content.image
          : content?.image?.startsWith('assets/')
            ? new URL(content.image, baseUrl).href
            : new URL(`/website-previews/template-2/service-images/${content?.image || 'haircut.jpg'}`, baseUrl).href;
        image.alt = `Illustrative photo for ${service.name}`;
        const body = doc.createElement('div');
        const heading = doc.createElement('h3'); heading.textContent = service.name;
        const description = doc.createElement('p');
        description.textContent = limitServiceDescription(savedDescription)
          || content?.description
          || template2ServiceContent(content?.catalogName || service.name)?.description
          || `${service.name} tailored to your hair and goals. Call ${owner} to discuss the service.`;
        body.append(heading, description); article.append(image, body); cards.append(article);
      }
    }
    const listedServices = parseGuidedServices(answers.services);
    setText('.rates h2', listedServices.some(service => service.price) ? 'SERVICES & PRICING' : 'SERVICE MENU');
    const ratesGrid = doc.querySelector('.rates-grid');
    if (ratesGrid) {
      ratesGrid.classList.add('hollie-service-tiles');
      ratesGrid.replaceChildren();
      let hasUnpricedService = false;
      for (const service of listedServices) {
        const content = serviceContent[service.name.toLowerCase()];
        const savedDescription = serviceDetails.find(item => item.name.trim().toLowerCase() === service.name.toLowerCase())?.description;
        const description = limitServiceDescription(savedDescription)
          || content?.description
          || template2ServiceContent(content?.catalogName || service.name)?.description
          || `${service.name} tailored to your hair and goals. Call ${owner} to discuss the service.`;
        const tile = doc.createElement('article'); tile.className = 'hollie-service-tile';
        const title = doc.createElement('h3'); title.textContent = service.name;
        const copy = doc.createElement('p'); copy.textContent = description.split(/(?<=[.!?])\s+/)[0];
        tile.append(title, copy);
        if (service.price) {
          const price = doc.createElement('strong'); price.textContent = service.price;
          tile.append(price);
        } else {
          hasUnpricedService = true;
        }
        ratesGrid.append(tile);
      }
      if (hasUnpricedService) {
        const note = doc.createElement('p');
        note.className = 'hollie-pricing-note';
        note.textContent = 'Call Hollie for current pricing.';
        ratesGrid.after(note);
      }
    }
    const meetImage = doc.querySelector<HTMLImageElement>('.meet-grid > img');
    if (meetImage) {
      meetImage.src = new URL('assets/hollie-cutting-hair-working.png', baseUrl).href;
      meetImage.alt = `${owner} cutting a client's hair`;
    }
    setText('.meet-copy h2', `MEET ${owner.toUpperCase()}`);
    const meetCopy = doc.querySelector('.meet-copy');
    if (meetCopy) {
      meetCopy.querySelectorAll('p').forEach(p => p.remove());
      for (const copy of [
        `${owner} welcomes clients to her private suite at ${salonName} in ${city}.`,
        'She offers men’s and women’s cuts, color, highlights, balayage, beard services, kids cuts, facial waxing, and hair and scalp treatments.',
        'Call to ask about services or arrange an appointment.',
      ]) { const p = doc.createElement('p'); p.textContent = copy; meetCopy.append(p); }
    }
    const contact = doc.querySelector('.contact-grid > div');
    if (contact) {
      contact.replaceChildren();
      const h2 = doc.createElement('h2'); h2.textContent = 'Get In Touch';
      const addressHeading = doc.createElement('h3'); addressHeading.textContent = `At ${salonName}`;
      const address = doc.createElement('p');
      address.append('4124 Colonel Glenn Hwy', doc.createElement('br'), 'Dayton, OH 45431');
      const hoursHeading = doc.createElement('h3'); hoursHeading.textContent = 'Hours';
      const hours = doc.createElement('p'); hours.textContent = answers.hours.trim() || 'By appointment';
      const phoneHeading = doc.createElement('h3'); phoneHeading.textContent = 'Phone';
      const phoneLink = doc.createElement('a'); phoneLink.href = `tel:${digits}`; phoneLink.textContent = displayPhone;
      const phoneP = doc.createElement('p'); phoneP.append(phoneLink);
      contact.append(h2, addressHeading, address, hoursHeading, hours, phoneHeading, phoneP);
    }
    const oldMap = doc.querySelector('.contact-grid > img');
    if (oldMap) {
      const map = doc.createElement('iframe');
      map.className = 'hollie-contact-map';
      map.src = `https://www.google.com/maps?q=${encodeURIComponent(salonAddress)}&output=embed`;
      map.title = `Map to ${salonName}`;
      map.loading = 'lazy';
      map.referrerPolicy = 'no-referrer-when-downgrade';
      oldMap.replaceWith(map);
    }
  } else {
    const mobileHomeLink = doc.createElement('a');
    mobileHomeLink.className = 'hollie-home-link';
    mobileHomeLink.href = siteRoot || '#';
    if (!siteRoot) mobileHomeLink.dataset.guidedPage = '/';
    mobileHomeLink.textContent = '← Home';
    doc.querySelector('.site-header .nav-rail')?.append(mobileHomeLink);
    setText('.solution-hero h1', `HAIR LOSS SOLUTIONS IN ${city.toUpperCase()}`);
    setText('.solution-story-copy p:last-child', `Ask ${owner} about available options and next steps in a private conversation.`);
    setText('.solution-consultation-copy', `Call ${owner} to ask about hair systems and arrange a private consultation.`);
    const stylingImage = doc.querySelector<HTMLImageElement>('.solution-card:nth-child(2) img');
    if (stylingImage) {
      stylingImage.src = new URL('assets/hollie-styling-mens-hair.png', baseUrl).href;
      stylingImage.alt = 'Illustrative image of Hollie styling a man’s hair';
    }
  }
  const style = doc.createElement('style');
  style.textContent = `.hollie-wordmark{display:flex;align-items:center;color:#c4a56d;font:600 clamp(20px,2.5vw,34px)/1 Oswald,sans-serif;letter-spacing:.04em;text-transform:uppercase;max-width:320px;text-decoration:none}.site-header .hollie-wordmark{min-height:85px}footer .hollie-wordmark{min-height:50px}footer a{color:#fff}.hollie-home-link{display:none;color:#c4a56d;font:600 16px/1 Oswald,sans-serif;text-decoration:none;white-space:nowrap}.services{min-height:0}.service-head{background-color:#35302b;background-blend-mode:multiply}.rates{height:auto;min-height:913px}.rates-grid{height:auto;grid-template-columns:48% 52%;gap:20px}.price-list{padding:30px 25px 20px 0}.price-list p{font-size:clamp(15px,1.6vw,21px)}.price-list b{font-size:.8em;color:#8b6b40}.rates-actions{padding:24px 0 40px}.meet{height:auto;min-height:660px}.meet-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:38px;align-items:start}.meet-grid>img{width:100%;height:auto;aspect-ratio:1;object-fit:cover}.meet-copy h2{margin-bottom:24px;font-size:clamp(36px,4vw,50px)}.meet-copy p{font-size:clamp(18px,2vw,22px)}.contact{height:auto;min-height:440px}.contact a:not(.hollie-directions){color:#9c713b}.hollie-location{display:flex;min-height:337px;flex-direction:column;justify-content:center;padding:36px;background:linear-gradient(90deg,rgba(15,13,12,.85),rgba(15,13,12,.55)),url(${new URL('assets/hero.jpg', baseUrl).href}) center/cover;color:#fff}.hollie-location-label{color:#c4a56d;font:600 14px/1.3 Barlow,sans-serif;letter-spacing:.18em}.hollie-location h3{font:500 29px/1.2 Oswald,sans-serif}.hollie-location>p:not(.hollie-location-label){font:300 20px/1.4 Roboto,sans-serif}.hollie-directions{display:inline-block;align-self:flex-start;padding:13px 20px;background:#c4a56d;color:#171717;font:600 19px/1.2 Oswald,sans-serif;text-decoration:none}@media(max-width:900px){.rates-grid,.meet-grid{grid-template-columns:1fr}.price-list{padding:0}.hollie-wordmark{max-width:220px}.site-header .hollie-wordmark{min-height:50px}.hollie-home-link{display:block}.contact-grid{grid-template-columns:1fr}.hero h1,.solution-hero h1{font-size:clamp(42px,11vw,57px)}}`;
  doc.head.append(style);
  const layoutStyle = doc.createElement('style');
  layoutStyle.textContent = `.price-list p{display:grid;grid-template-columns:minmax(0,auto) minmax(24px,1fr) auto;gap:12px;text-align:left}.price-list span{min-width:0}.price-list b{font-size:.78em;white-space:nowrap}.rates-grid{align-items:start}.rates-grid>img{max-width:100%}.meet-grid>img{max-width:480px;justify-self:center}.meet-copy h2{margin-bottom:24px}@media(max-width:900px){.meet-grid>img{width:100%}.price-list p{grid-template-columns:minmax(0,auto) minmax(10px,1fr) auto}.price-list b{font-size:.72em}}@media(min-width:901px) and (max-width:1100px){.rates-grid{grid-template-columns:minmax(0,42%) minmax(0,1fr);gap:24px}.rates-grid>img{width:100%;height:auto;object-fit:contain;margin:20px 0 0}.price-list{padding:22px 0 0}.price-list p{font-size:17px}.contact-grid{grid-template-columns:minmax(0,44%) minmax(0,1fr);gap:24px}.contact-grid>div:first-child p{font-size:18px}.hollie-location h3{font-size:27px}}`;
  doc.head.append(layoutStyle);
  const pricingStyle = doc.createElement('style');
  pricingStyle.textContent = '.price-list p.pricing-note{display:block;border:0;margin-top:18px;color:#8b6b40;font:400 18px/1.4 Barlow,sans-serif;text-align:left}';
  doc.head.append(pricingStyle);
  const tileStyle = doc.createElement('style');
  tileStyle.textContent = '.rates{min-height:0}.rates h2{margin-left:0;margin-bottom:35px}.rates-grid.hollie-service-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;height:auto}.hollie-service-tile{min-height:136px;box-sizing:border-box;padding:18px;border:1px solid rgba(0,0,0,.08);border-radius:14px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.04)}.hollie-service-tile h3{margin:0 0 8px;font:700 17px/1.25 system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}.hollie-service-tile p{margin:0;font:400 14.4px/1.45 system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}.hollie-service-tile strong{display:block;margin-top:12px;color:#8b6b40;font:700 15px/1.3 system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}.hollie-pricing-note{margin:18px 0 0;color:#8b6b40;text-align:center;font:400 17px/1.4 Barlow,sans-serif}.rates-actions{margin-top:24px}@media(max-width:1100px){.rates-grid.hollie-service-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:650px){.rates-grid.hollie-service-tiles{grid-template-columns:1fr;gap:14px}.rates h2{margin-left:0}}';
  doc.head.append(tileStyle);
  const philosophyStyle = doc.createElement('style');
  philosophyStyle.textContent = '.philosophy{height:auto;min-height:0;padding:50px 0 65px}@media(max-width:900px){.philosophy{padding:50px 0 60px}}';
  doc.head.append(philosophyStyle);
  const mapStyle = doc.createElement('style');
  mapStyle.textContent = '.hollie-contact-map{display:block;width:100%;height:400px;border:0}@media(max-width:900px){.hollie-contact-map{height:360px}}';
  doc.head.append(mapStyle);
  const photoBreakStyle = doc.createElement('style');
  photoBreakStyle.textContent = '.logo-break{position:relative;isolation:isolate}.logo-break::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(0,0,0,.55)}';
  doc.head.append(photoBreakStyle);
  if (!siteRoot) {
    const previewNavigation = doc.createElement('script');
    previewNavigation.textContent = `document.addEventListener('click',function(e){const a=e.target.closest('a[data-guided-page]');if(a){e.preventDefault();parent.postMessage({type:'guided-template-page',page:a.dataset.guidedPage},'*')}});`;
    doc.body.append(previewNavigation);
  }
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}
