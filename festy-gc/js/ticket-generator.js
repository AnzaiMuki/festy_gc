/**
 * Gestionnaire de génération de tickets
 */

let currentName = '';
let currentEmail = '';
let currentBarcodeValue = '';

function getNextTicketNumber() {
  let n = parseInt(localStorage.getItem(CONFIG.ticket.localStorageKey) || CONFIG.ticket.initialNumber);
  n++;
  localStorage.setItem(CONFIG.ticket.localStorageKey, n);
  return n;
}

function renderTicket(name, num) {
  const formatted = num.toString().padStart(6, '0');
  currentBarcodeValue = `${CONFIG.ticket.prefix}-${formatted}`;
  
  document.getElementById('ticketHolderName').textContent = name.toUpperCase();
  
  JsBarcode('#barcodeCanvas', currentBarcodeValue, {
    format: CONFIG.ticket.barcode.format,
    width: CONFIG.ticket.barcode.width,
    height: CONFIG.ticket.barcode.height,
    displayValue: false,
    margin: 0,
    background: 'transparent',
    lineColor: CONFIG.ticket.barcode.lineColor
  });
}

/**
 * Récupère le code-barres en base64 pour l'email
 */
function getBarcodeBase64() {
  const barcodeCanvas = document.getElementById('barcodeCanvas');
  if (barcodeCanvas) {
    return barcodeCanvas.toDataURL('image/png');
  }
  return null;
}

/**
 * Attend que le code-barres soit généré
 */
function waitForBarcode() {
  return new Promise((resolve) => {
    const checkBarcode = () => {
      const barcodeCanvas = document.getElementById('barcodeCanvas');
      if (barcodeCanvas && barcodeCanvas.toDataURL() !== document.createElement('canvas').toDataURL()) {
        resolve();
      } else {
        setTimeout(checkBarcode, 100);
      }
    };
    checkBarcode();
  });
}

async function sendTicketEmail(name, email, num) {
  const formatted = num.toString().padStart(6, '0');
  const ticketCode = `${CONFIG.ticket.prefix}-${formatted}`;
  
  console.log('📧 Préparation envoi email à:', email);
  
  // Attendre que le code-barres soit prêt
  await waitForBarcode();
  
  // Récupérer le code-barres en base64
  const barcodeBase64 = getBarcodeBase64();
  console.log('📊 Code-barres récupéré:', barcodeBase64 ? 'OUI ✓' : 'NON ✗');
  
  // Paramètres qui correspondent EXACTEMENT au template EmailJS
  const templateParams = {
    // Variables utilisées dans le template
    name: name,                              // {{name}}
    email: email,                            // {{email}}
    date: CONFIG.event.date,                 // {{date}}
    heure: CONFIG.event.time,                // {{heure}}
    lieu: CONFIG.event.location,             // {{lieu}}
    tarif: `${CONFIG.event.price} ${CONFIG.event.currency}`,  // {{tarif}}
    barcode_image: barcodeBase64,            // {{barcode_image}}
    ticket: ticketCode,                      // {{ticket}} (si utilisé)
    event: CONFIG.event.name                 // {{event}} (si utilisé)
  };
  
  console.log('📋 Paramètres envoyés:');
  console.log('  - name:', templateParams.name);
  console.log('  - email:', templateParams.email);
  console.log('  - date:', templateParams.date);
  console.log('  - heure:', templateParams.heure);
  console.log('  - lieu:', templateParams.lieu);
  console.log('  - tarif:', templateParams.tarif);
  console.log('  - barcode_image:', templateParams.barcode_image ? 'PRÉSENT' : 'ABSENT');
  console.log('  - ticket:', templateParams.ticket);
  
  try {
    const response = await emailjs.send(
      CONFIG.emailJS.serviceID,
      CONFIG.emailJS.templateID,
      templateParams
    );
    
    console.log('✅ Email envoyé avec succès !');
    console.log('  - Statut:', response.status);
    console.log('  - Texte:', response.text);
    return true;
    
  } catch (err) {
    console.error('❌ Échec envoi email:');
    console.error('  - Message:', err.message);
    console.error('  - Nom:', err.name);
    console.error('  - Texte:', err.text);
    console.error('  - Stack:', err.stack);
    return false;
  }
}

console.log('✅ Module Ticket Generator chargé');