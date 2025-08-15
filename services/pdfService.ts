
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const generatePDF = async (elementId: string) => {
  const input = document.getElementById(elementId);
  if (!input) {
    console.error(`Element with id "${elementId}" not found.`);
    return;
  }
  
  // Temporarily remove shadows for cleaner PDF capture
  const originalShadow = input.style.boxShadow;
  input.style.boxShadow = 'none';

  // Temporarily force light mode for PDF consistency
  const htmlElement = document.documentElement;
  const wasDark = htmlElement.classList.contains('dark');
  if(wasDark) {
    htmlElement.classList.remove('dark');
  }


  try {
    const canvas = await html2canvas(input, {
      scale: 2, // Higher scale for better quality
      useCORS: true,
      backgroundColor: wasDark ? '#f8fafc' : window.getComputedStyle(document.body).getPropertyValue('background-color'),
    });
    
    const imgData = canvas.toDataURL('image/png');
    
    // A4 dimensions in 'pt' units
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4'
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const ratio = canvasWidth / canvasHeight;

    let imgWidth = pdfWidth - 40; // with some margin
    let imgHeight = imgWidth / ratio;
    
    // if image height is too big, rescale based on height
    if (imgHeight > pdfHeight - 40) {
      imgHeight = pdfHeight - 40;
      imgWidth = imgHeight * ratio;
    }

    const x = (pdfWidth - imgWidth) / 2;
    const y = (pdfHeight - imgHeight) / 2;
    
    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save(`invoice-${Date.now()}.pdf`);
    
  } catch (error) {
    console.error("Error generating PDF:", error);
  } finally {
    // Restore the shadow
    input.style.boxShadow = originalShadow;
    // Restore dark mode if it was enabled
    if(wasDark) {
        htmlElement.classList.add('dark');
    }
  }
};
