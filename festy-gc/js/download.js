/**
 * Gestionnaire de téléchargement (Image uniquement)
 * Le PDF est géré par ticket-pdf-template.js
 */

/**
 * Remplace le canvas du code-barres par une image pour la capture
 */
function replaceBarcodeWithImage() {
  const barcodeCanvas = document.getElementById('barcodeCanvas');
  const barcodeImg = document.createElement('img');
  
  barcodeImg.src = barcodeCanvas.toDataURL('image/png');
  barcodeImg.id = 'barcodeImgTemp';
  barcodeImg.alt = 'Code-barres';
  barcodeImg.style.width = barcodeCanvas.offsetWidth + 'px';
  barcodeImg.style.height = barcodeCanvas.offsetHeight + 'px';
  barcodeImg.style.display = 'inline-block';
  
  const parent = barcodeCanvas.parentNode;
  parent.replaceChild(barcodeImg, barcodeCanvas);
  
  return { parent, barcodeImg, barcodeCanvas };
}

/**
 * Restaure le canvas original après la capture
 */
function restoreBarcodeCanvas(parent, barcodeImg, barcodeCanvas) {
  if (parent && barcodeImg && barcodeCanvas) {
    parent.replaceChild(barcodeCanvas, barcodeImg);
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
}

/**
 * Active l'état de chargement du bouton
 */
function setButtonLoading(btn, isLoading) {
  if (isLoading) {
    btn.disabled = true;
    btn.dataset.originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Génération...';
  }
}

/**
 * Affiche un feedback temporaire sur le bouton
 */
function showButtonFeedback(btn, icon, text, duration = 2000) {
  const originalHTML = btn.dataset.originalHTML;
  btn.innerHTML = `<i class="fas fa-${icon}"></i> ${text}`;
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = originalHTML;
  }, duration);
}

/**
 * Télécharge le ticket au format Image uniquement
 */
async function downloadTicketImage() {
  const btn = document.getElementById('downloadImgAction');
  
  if (typeof html2canvas === 'undefined') {
    alert('La bibliothèque html2canvas n\'est pas chargée. Veuillez rafraîchir la page.');
    return;
  }

  setButtonLoading(btn, true);
  const elements = replaceBarcodeWithImage();

  try {
    const canvas = await html2canvas(
      document.getElementById('ticketPreviewContainer'), 
      {
        scale: 2,
        useCORS: true, 
        backgroundColor: '#1A1720',
        logging: false,
        allowTaint: true
      }
    );
    
    const link = document.createElement('a');
    link.download = `${currentBarcodeValue}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showButtonFeedback(btn, 'circle-check', 'Image Téléchargée !');

  } catch(error) {
    console.error('Erreur capture image:', error);
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalHTML;
    alert('Erreur lors de la capture de l\'image. Veuillez réessayer.');
    
  } finally {
    restoreBarcodeCanvas(elements.parent, elements.barcodeImg, elements.barcodeCanvas);
  }
}

console.log('✅ Module Download chargé');