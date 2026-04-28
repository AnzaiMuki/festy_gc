/**
 * Gestionnaire de paiement FedaPay
 */

function initializePayment() {
  const btn = document.getElementById('payNowBtn');

  if (!currentName || !currentEmail) {
    goBackToForm();
    return;
  }

  if (typeof FedaPay === 'undefined') {
    alert('Le service de paiement n\'est pas disponible. Veuillez rafraîchir la page.');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Ouverture en cours…';

  try {
    const handler = FedaPay.init({
      public_key: CONFIG.fedaPay.publicKey,
      transaction: {
        amount: CONFIG.event.price,
        description: `Ticket ${CONFIG.event.name} — ${currentName}`
      },
      customer: {
        email: currentEmail,
        lastname: currentName
      },
      onComplete: function(resp) {
        console.log('✅ Paiement FedaPay:', resp.reason);
        
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-lock"></i> Payer ' + CONFIG.event.price + ' ' + CONFIG.event.currency + ' via FedaPay';
        
        if (resp && (resp.reason === 'approved' || resp.transaction?.status === 'approved')) {
          finalizeAfterPayment();
        } else if (resp && resp.reason !== 'dialog_dismissed') {
          finalizeAfterPayment();
        }
      }
    });

    handler.open();

  } catch(err) {
    console.error('❌ Erreur FedaPay:', err);
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-lock"></i> Payer ' + CONFIG.event.price + ' ' + CONFIG.event.currency + ' via FedaPay';
    alert('Erreur lors de l\'initialisation du paiement. Veuillez réessayer.');
  }
}

async function finalizeAfterPayment() {
  const num = getNextTicketNumber();
  
  // Générer le ticket (crée le code-barres dans le canvas)
  renderTicket(currentName, num);
  
  // Attendre un peu que le code-barres soit rendu
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Envoyer l'email avec le code-barres
  const emailSent = await sendTicketEmail(currentName, currentEmail, num);
  
  if (emailSent) {
    console.log('✅ Email envoyé avec succès');
  } else {
    console.warn('⚠️ Échec de l\'envoi email - vérifiez les logs');
  }
  
  document.getElementById('stepPayment').classList.add('hidden');
  document.getElementById('stepTicket').classList.remove('hidden');
}

console.log('✅ Module Payment chargé');