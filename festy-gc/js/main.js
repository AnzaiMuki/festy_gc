/**
 * Point d'entrée principal de l'application
 * Gère la navigation entre les étapes et les événements utilisateur
 */

/**
 * Valide les informations du formulaire et passe à l'étape de paiement
 */
function validateForm() {
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('emailAddress').value.trim();
  
  if (!name) {
    alert('Veuillez entrer votre nom complet.');
    return;
  }
  
  if (!email || !email.includes('@')) {
    alert('Veuillez entrer un email valide.');
    return;
  }
  
  currentName = name;
  currentEmail = email;
  
  document.getElementById('displayUserName').textContent = name;
  document.getElementById('stepForm').classList.add('hidden');
  document.getElementById('stepPayment').classList.remove('hidden');
}

/**
 * Retourne à l'étape du formulaire
 */
function goBackToForm() {
  document.getElementById('stepForm').classList.remove('hidden');
  document.getElementById('stepPayment').classList.add('hidden');
  document.getElementById('stepTicket').classList.add('hidden');
  
  // Réinitialiser les champs
  document.getElementById('fullName').value = '';
  document.getElementById('emailAddress').value = '';
}

/**
 * Initialise tous les écouteurs d'événements
 */
function initializeEventListeners() {
  // Étape 1 : Validation du formulaire
  document.getElementById('validateInfoBtn').addEventListener('click', validateForm);
  
  // Étape 2 : Paiement
  document.getElementById('payNowBtn').addEventListener('click', initializePayment);
  document.getElementById('backToFormBtn').addEventListener('click', goBackToForm);
  
  // Étape 3 : Téléchargement
  document.getElementById('downloadPdfAction').addEventListener('click', downloadTicketPDF);
  document.getElementById('downloadImgAction').addEventListener('click', downloadTicketImage);
  
  // Touche Entrée pour valider le formulaire
  document.getElementById('fullName').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') document.getElementById('emailAddress').focus();
  });
  
  document.getElementById('emailAddress').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') validateForm();
  });
}

/**
 * Vérifie que toutes les dépendances sont chargées
 */
function checkDependencies() {
  const dependencies = [
    { name: 'EmailJS', loaded: typeof emailjs !== 'undefined' },
    { name: 'FedaPay', loaded: typeof FedaPay !== 'undefined' },
    { name: 'Html2Canvas', loaded: typeof html2canvas !== 'undefined' },
    { name: 'JsPDF', loaded: typeof window.jspdf !== 'undefined' },
    { name: 'JsBarcode', loaded: typeof JsBarcode !== 'undefined' }
  ];
  
  const missing = dependencies.filter(dep => !dep.loaded);
  
  if (missing.length > 0) {
    console.warn('⚠️ Dépendances manquantes:', missing.map(d => d.name).join(', '));
  } else {
    console.log('✅ Toutes les dépendances sont chargées');
  }
  
  return missing.length === 0;
}

/**
 * Initialisation de l'application
 */
function init() {
  console.log('🎵 FESTY GC Billetterie - Initialisation');
  
  // Vérifier les dépendances
  const depsOk = checkDependencies();
  
  if (!depsOk) {
    console.warn('⚠️ Certaines fonctionnalités pourraient ne pas être disponibles');
  }
  
  // Initialiser les écouteurs
  initializeEventListeners();
  
  console.log('✅ Application prête');
}

// Démarrage de l'application au chargement du DOM
document.addEventListener('DOMContentLoaded', init);

console.log('✅ Module Main chargé');