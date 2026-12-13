(() => {
  const language = document.documentElement.lang.startsWith('en') ? 'en' : 'fr';
  const locale = language === 'en' ? 'en-CA' : 'fr-CA';
  const copy = language === 'en'
    ? {
        higher: 'In this scenario, the estimated spring price is higher than the estimated price for buying now.',
        lower: 'In this scenario, the estimated spring price is lower than the estimated price for buying now.',
        open: 'Open menu',
        close: 'Close menu',
      }
    : {
        higher: 'Dans ce scénario, le prix estimé au printemps est supérieur à celui de votre scénario d’achat maintenant.',
        lower: 'Dans ce scénario, le prix estimé au printemps est inférieur à celui de votre scénario d’achat maintenant.',
        open: 'Ouvrir le menu',
        close: 'Fermer le menu',
      };
  const fields = ['asking-price', 'negotiation', 'growth', 'competition'].map((id) => document.getElementById(id));
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
  const output = {
    savings: document.getElementById('savings-result'),
    today: document.getElementById('today-result'),
    spring: document.getElementById('spring-result'),
    summary: document.getElementById('result-summary'),
  };
  const calculate = () => {
    const [asking, negotiation, growth, competition] = fields.map((field) => Number(field.value));
    if (![asking, negotiation, growth, competition].every(Number.isFinite) || asking <= 0) return;
    const todayPrice = asking * (1 - negotiation / 100);
    const springPrice = asking * (1 + growth / 100) * (1 + competition / 100);
    const difference = springPrice - todayPrice;
    output.today.textContent = money.format(todayPrice);
    output.spring.textContent = money.format(springPrice);
    output.savings.textContent = `${difference >= 0 ? '+' : '−'}${money.format(Math.abs(difference))}`;
    output.summary.textContent = difference >= 0 ? copy.higher : copy.lower;
  };
  fields.forEach((field) => field.addEventListener('input', calculate));
  calculate();
  document.getElementById('year').textContent = new Date().getFullYear();

  const menu = document.getElementById('primary-navigation');
  const mobileToggle = document.querySelector('.reference-navigation-toggle');
  const triggers = [...document.querySelectorAll('.reference-navigation-trigger[aria-controls]')];
  const closeDropdowns = (exceptId) => {
    triggers.forEach((trigger) => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      if (panel.id !== exceptId) {
        trigger.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
      }
    });
  };
  triggers.forEach((trigger) => trigger.addEventListener('click', () => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    const open = trigger.getAttribute('aria-expanded') === 'true';
    closeDropdowns(open ? null : panel.id);
    trigger.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  }));
  mobileToggle.addEventListener('click', () => {
    const open = mobileToggle.getAttribute('aria-expanded') === 'true';
    mobileToggle.setAttribute('aria-expanded', String(!open));
    mobileToggle.setAttribute('aria-label', open ? copy.open : copy.close);
    menu.classList.toggle('is-mobile-open', !open);
    if (open) closeDropdowns(null);
  });
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', copy.open);
    menu.classList.remove('is-mobile-open');
    closeDropdowns(null);
  }));
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.reference-navigation')) closeDropdowns(null);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDropdowns(null);
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.setAttribute('aria-label', copy.open);
      menu.classList.remove('is-mobile-open');
    }
  });
})();
