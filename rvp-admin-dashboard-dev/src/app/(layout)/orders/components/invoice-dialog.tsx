"use client"

import { useRef } from "react"
import { useReactToPrint } from "react-to-print"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Printer, Download } from "lucide-react"
import { InvoiceTemplate } from "./invoice-template"
import { downloadInvoiceAsPDF, generateInvoiceNumber, formatInvoiceDate } from "./invoice-utils"
import type { Order } from "../../../../types/order"

type InvoiceDialogProps = {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  couponData?: {
    title?: string
    code?: string
  } | null
}

export function InvoiceDialog({
  order,
  open,
  onOpenChange,
  couponData,
}: InvoiceDialogProps) {
  if (!order) return null

  const invoiceNumber = generateInvoiceNumber(order)
  const invoiceDate = formatInvoiceDate(new Date(order.orderDate))
  const componentRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Invoice-${invoiceNumber}`,
    pageStyle: `
      @page {
        margin: 5mm;
        size: A4;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
        }
        .no-print {
          display: none !important;
        }
        #invoice-template {
          padding: 10px !important;
          margin: 0 !important;
        }
      }
    `,
  })

  const handleDownload = async () => {
    try {
      const orderId = order.id
      const orderType = order.type === "normal" ? "N" : "S"
      const filename = `Invoice-ORD-${orderType}-${String(orderId).padStart(6, "0")}-${invoiceNumber}.pdf`
      await downloadInvoiceAsPDF("invoice-template", filename)
    } catch (error) {
      console.error("Failed to download invoice:", error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-full max-h-[95vh] overflow-hidden p-0 gap-0">
        {/* Header with Actions */}
        <div className="bg-emerald-500 text-white px-6 py-4 flex items-center justify-between no-print">
          <DialogTitle className="text-lg font-semibold text-white">Tax Invoice</DialogTitle>
          <div className="flex gap-2 mr-3.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleDownload}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-80px)] bg-gray-50">
          <div ref={componentRef}>
            <InvoiceTemplate
              order={order}
              invoiceNumber={invoiceNumber}
              invoiceDate={invoiceDate}
              couponData={couponData}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

