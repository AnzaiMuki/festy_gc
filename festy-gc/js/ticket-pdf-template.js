/**
 * Template PDF - Générateur pour téléchargement
 */

async function downloadTicketPDF() {
  const btn = document.getElementById('downloadPdfAction');
  
  if (typeof window.jspdf === 'undefined') {
    alert('Bibliothèque PDF non chargée. Rafraîchissez la page.');
    return;
  }

  setButtonLoading(btn, true);

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Image de fond
    try {
      const bgImage = await loadImage('assets/ticket-bg.png');
      pdf.addImage(bgImage, 'PNG', 0, 0, pageWidth, pageHeight);
    } catch (error) {
      console.warn('Image non trouvée, fond noir');
      pdf.setFillColor(13, 11, 16);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    }
    
    // Couche semi-transparente
    pdf.setFillColor(13, 11, 16);
    pdf.setGState(new pdf.GState({ opacity: 0.7 }));
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    pdf.setGState(new pdf.GState({ opacity: 1 }));
    
    // Bandeau doré
    pdf.setFillColor(232, 184, 75);
    pdf.rect(0, 0, pageWidth, 8, 'F');
    
    // En-tête
    pdf.setTextColor(232, 184, 75);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text('FESTY GC', pageWidth / 2, 25, { align: 'center' });
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('CONFIRMATION DE RÉSERVATION', pageWidth / 2, 33, { align: 'center' });
    
    // Ligne
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.3);
    pdf.line(20, 38, pageWidth - 20, 38);
    
    // Carte info
    pdf.setFillColor(26, 23, 32);
    pdf.setGState(new pdf.GState({ opacity: 0.8 }));
    pdf.roundedRect(15, 45, pageWidth - 30, 80, 3, 3, 'F');
    pdf.setGState(new pdf.GState({ opacity: 1 }));
    
    // Titulaire
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('TITULAIRE', 25, 57);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(currentName.toUpperCase(), 25, 64);
    
    // Email
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('EMAIL', 25, 74);
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(10);
    pdf.text(currentEmail, 25, 81);
    
    // Événement
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.text('ÉVÉNEMENT', 25, 93);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text('FESTY GC 2026', 25, 100);
    
    // Date
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('DATE', 25, 110);
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(10);
    pdf.text('25 Mai 2026 - 19h00', 25, 117);
    
    // Ligne
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.2);
    pdf.line(15, 132, pageWidth - 15, 132);
    
    // Ticket
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('NUMÉRO DE TICKET', 25, 144);
    pdf.setTextColor(232, 184, 75);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(currentBarcodeValue, 25, 152);
    
    // Prix
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('TARIF', 25, 164);
    pdf.setTextColor(46, 204, 113);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('3000 FCFA', 25, 171);
    
    // ============================================
    // CODE-BARRES CENTRÉ
    // ============================================
    const footerLineY = 188;
    const barcodeCanvas = document.getElementById('barcodeCanvas');
    if (barcodeCanvas) {
      const barcodeImg = barcodeCanvas.toDataURL('image/png');
      const barcodeWidth = 80;   // Largeur augmentée pour meilleure visibilité
      const barcodeHeight = 18;  // Hauteur augmentée
      
      // Centrage horizontal
      const barcodeX = (pageWidth - barcodeWidth) / 2;  // Centré !
      const marginBeforeFooter = 10;
      const barcodeY = footerLineY - barcodeHeight - marginBeforeFooter;
      
      pdf.addImage(barcodeImg, 'PNG', barcodeX, barcodeY, barcodeWidth, barcodeHeight);
    }
    
    // Pied de page
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.3);
    pdf.line(20, footerLineY, pageWidth - 20, footerLineY);
    
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Ce ticket est unique et sécurisé.', pageWidth / 2, footerLineY + 8, { align: 'center' });
    pdf.text('Présentez-le à l\'entrée de l\'événement.', pageWidth / 2, footerLineY + 13, { align: 'center' });
    
    // Téléchargement
    pdf.save(`${currentBarcodeValue}.pdf`);
    showButtonFeedback(btn, 'circle-check', 'PDF Téléchargé !');
    console.log('✅ PDF téléchargé');

  } catch (error) {
    console.error('Erreur PDF:', error);
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalHTML || '<i class="fas fa-file-pdf"></i> PDF';
    alert('Erreur lors de la génération du PDF.');
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image non trouvée: ${src}`));
    img.src = src;
  });
}

console.log('✅ Module PDF Template chargé');