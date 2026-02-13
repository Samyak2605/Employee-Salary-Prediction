import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import type { Order } from "../../../../types/order"

/**
 * Recursively replace all lab() colors with hex equivalents in an element
 */
function replaceLabColors(element: HTMLElement): void {
  // Get computed styles
  const computedStyle = window.getComputedStyle(element)
  
  // Replace color if it contains lab()
  if (computedStyle.color && computedStyle.color.includes('lab')) {
    element.style.color = '#000000'
  }
  
  // Replace backgroundColor if it contains lab()
  if (computedStyle.backgroundColor && computedStyle.backgroundColor.includes('lab')) {
    const bgColor = computedStyle.backgroundColor
    // Try to preserve white/gray backgrounds
    if (bgColor.includes('1 0 0') || bgColor.includes('0.985') || bgColor.includes('0.97')) {
      element.style.backgroundColor = '#ffffff'
    } else if (bgColor.includes('0.922') || bgColor.includes('0.97')) {
      element.style.backgroundColor = '#f3f4f6'
    } else {
      element.style.backgroundColor = 'transparent'
    }
  }
  
  // Replace borderColor if it contains lab()
  if (computedStyle.borderColor && computedStyle.borderColor.includes('lab')) {
    element.style.borderColor = '#d1d5db'
  }
  
  // Process all child elements
  Array.from(element.children).forEach(child => {
    replaceLabColors(child as HTMLElement)
  })
}

/**
 * Generate a unique invoice number based on order ID and date
 */
export function generateInvoiceNumber(order: Order): string {
  const orderId = String(order.id).padStart(6, "0")
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0")
  return `${year}${month}${day}${orderId}${random}`
}

/**
 * Format date for invoice display
 */
export function formatInvoiceDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

/**
 * Print the invoice
 */
export function printInvoice(elementId: string = "invoice-template"): void {
  const invoiceElement = document.getElementById(elementId)
  if (!invoiceElement) {
    console.error("Invoice element not found")
    return
  }

  // Create a new window for printing
  const printWindow = window.open("", "_blank")
  if (!printWindow) {
    console.error("Failed to open print window")
    return
  }

  // Get the invoice HTML
  const invoiceHTML = invoiceElement.innerHTML

  // Write the HTML to the new window
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice</title>
        <style>
          body {
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
          }
          @media print {
            body {
              margin: 0;
              padding: 20px;
            }
            @page {
              margin: 0;
              size: auto;
            }
            @page :first {
              margin: 0;
            }
            @page :left {
              margin: 0;
            }
            @page :right {
              margin: 0;
            }
          }
        </style>
      </head>
      <body>
        ${invoiceHTML}
      </body>
    </html>
  `)

  printWindow.document.close()

  // Wait for images to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print()
      // Close the window after printing (optional)
      // printWindow.close()
    }, 250)
  }
}

/**
 * Download invoice as PDF
 */
export async function downloadInvoiceAsPDF(
  elementId: string = "invoice-template",
  filename?: string,
): Promise<void> {
  const invoiceElement = document.getElementById(elementId)
  if (!invoiceElement) {
    console.error("Invoice element not found")
    return
  }

  try {
    // Clone the invoice element to an isolated container to avoid parent styles
    const clone = invoiceElement.cloneNode(true) as HTMLElement
    const tempContainer = document.createElement('div')
    tempContainer.style.position = 'absolute'
    tempContainer.style.left = '-9999px'
    tempContainer.style.top = '0'
    tempContainer.style.width = `${invoiceElement.scrollWidth}px`
    tempContainer.style.backgroundColor = '#ffffff'
    tempContainer.style.isolation = 'isolate' // Isolate from parent styles
    tempContainer.appendChild(clone)
    document.body.appendChild(tempContainer)

    // Replace any lab() colors in the cloned element
    replaceLabColors(clone)

    // Wait a bit for the clone to be rendered
    await new Promise(resolve => setTimeout(resolve, 100))

    try {
      // Create canvas from the cloned element with aggressive color replacement
      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: invoiceElement.scrollWidth,
        windowHeight: invoiceElement.scrollHeight,
        allowTaint: false,
        onclone: (clonedDoc, clonedElement) => {
          // Remove all external stylesheets that might contain lab() colors
          const stylesheets = clonedDoc.querySelectorAll('link[rel="stylesheet"]')
          stylesheets.forEach(sheet => sheet.remove())

          // Remove all style tags that might contain lab() colors
          const allStyleTags = clonedDoc.querySelectorAll('style')
          allStyleTags.forEach(style => {
            // Check if style contains lab() and remove it
            if (style.textContent && style.textContent.includes('lab(')) {
              style.remove()
            }
          })

          // Add comprehensive style override to force hex colors only
          // This must be added AFTER removing other styles
          const safeStyle = clonedDoc.createElement('style')
          safeStyle.setAttribute('data-invoice-safe', 'true')
          safeStyle.textContent = `
            * {
              color: #000000 !important;
              background-color: transparent !important;
              border-color: #d1d5db !important;
            }
            #invoice-template {
              background-color: #ffffff !important;
              color: #000000 !important;
              font-family: Arial, sans-serif !important;
            }
            #invoice-template table th {
              background-color: #f3f4f6 !important;
              color: #000000 !important;
              border-color: #d1d5db !important;
            }
            #invoice-template table td {
              color: #000000 !important;
              border-color: #d1d5db !important;
            }
            #invoice-template img {
              border: none !important;
            }
          `
          clonedDoc.head.appendChild(safeStyle)

          // Force all inline styles to hex by iterating through all elements
          const allElements = clonedElement.querySelectorAll('*')
          allElements.forEach((el) => {
            const htmlEl = el as HTMLElement
            
            // Check and replace color
            const currentColor = htmlEl.style.color || window.getComputedStyle(htmlEl).color
            if (currentColor && currentColor.includes('lab')) {
              htmlEl.style.setProperty('color', '#000000', 'important')
            } else if (!htmlEl.style.color) {
              htmlEl.style.setProperty('color', '#000000', 'important')
            }
            
            // Check and replace backgroundColor
            const currentBg = htmlEl.style.backgroundColor || window.getComputedStyle(htmlEl).backgroundColor
            if (currentBg && currentBg.includes('lab')) {
              if (htmlEl.tagName === 'TH' || (htmlEl as HTMLElement).style.backgroundColor === 'rgb(243, 244, 246)') {
                htmlEl.style.setProperty('background-color', '#f3f4f6', 'important')
              } else if (htmlEl.id === 'invoice-template') {
                htmlEl.style.setProperty('background-color', '#ffffff', 'important')
              } else {
                htmlEl.style.setProperty('background-color', 'transparent', 'important')
              }
            }
            
            // Check and replace borderColor
            const currentBorder = htmlEl.style.borderColor || window.getComputedStyle(htmlEl).borderColor
            if (currentBorder && currentBorder.includes('lab')) {
              htmlEl.style.setProperty('border-color', '#d1d5db', 'important')
            }
          })
        }
      })

      // Calculate PDF dimensions
      const imgWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      const pdf = new jsPDF("p", "mm", "a4")

      // Add image to PDF (handle multi-page)
      const imgData = canvas.toDataURL("image/png")
      let heightLeft = imgHeight
      let position = 0

      // Add first page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      // Generate filename if not provided
      const pdfFilename = filename || `invoice-${Date.now()}.pdf`

      // Save the PDF
      pdf.save(pdfFilename)
    } finally {
      // Clean up: remove the temporary container
      document.body.removeChild(tempContainer)
    }
  } catch (error) {
    console.error("Error generating PDF:", error)
    throw error
  }
}

/**
 * Show invoice in a dialog with print and download options
 */
export function showInvoiceDialog(
  invoiceElement: HTMLElement,
  onPrint: () => void,
  onDownload: () => void,
): void {
  // This function can be used to show a dialog with print/download buttons
  // For now, we'll handle it directly in the component
}

