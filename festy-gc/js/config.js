/**
 * Configuration globale de l'application FESTY GC
 */

const CONFIG = {
  event: {
    name: 'FESTY GC 2026',
    date: '25 Mai 2026',
    day: '25',
    month: 'MAI',
    year: '2026',
    time: '19h00',
    openingTime: '18h30',
    location: 'Résidence Divine, Lokossa',
    locationShort: 'RESIDENCE DIVINE',
    type: 'Concert · Fête · Ambiance',
    price: 3000,
    currency: 'FCFA'
  },

  emailJS: {
    publicKey: 'EPv4uQ-07o7jvbIDE',
    serviceID: 'service_ljozok4',
    templateID: 'template_7nnhdbr'
  },

  fedaPay: {
    publicKey: 'pk_live_PnaLjnojFALVQz_SK7w_VZZW'
  },

  ticket: {
    prefix: 'FESTY-GC',
    localStorageKey: 'festygc_lastnum',
    initialNumber: 2101,
    barcode: {
      format: 'CODE128',
      width: 1.8,
      height: 45,
      lineColor: '#E8B84B'
    }
  }
};

// Initialisation EmailJS
(function() {
  try {
    emailjs.init(CONFIG.emailJS.publicKey);
    console.log('✅ EmailJS initialisé avec:', CONFIG.emailJS.publicKey);
  } catch (err) {
    console.error('❌ Erreur EmailJS:', err);
  }
})();

console.log('✅ Configuration chargée');