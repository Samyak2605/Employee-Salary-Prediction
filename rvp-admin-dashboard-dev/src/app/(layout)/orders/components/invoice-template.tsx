"use client"

import Image from "next/image"
import type { Order } from "../../../../types/order"
import logo from "../../../../../public/logo.png"

type InvoiceTemplateProps = {
  order: Order
  invoiceNumber: string
  invoiceDate: string
  couponData?: {
    title?: string
    code?: string
  } | null
}

// PDF-safe color constants (hex only, no lab() colors)
const COLORS = {
  white: "#ffffff",
  black: "#000000",
  gray600: "#4b5563",
  gray400: "#9ca3af",
  gray300: "#d1d5db",
  gray100: "#f3f4f6",
}

// Convert number to words (Indian numbering system)
function numberToWords(num: number): string {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ]
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ]

  function convertHundreds(n: number): string {
    let result = ""
    if (n >= 100) {
      result += ones[Math.floor(n / 100)] + " Hundred "
      n %= 100
    }
    if (n >= 20) {
      result += tens[Math.floor(n / 10)] + " "
      n %= 10
    }
    if (n > 0) {
      result += ones[n] + " "
    }
    return result.trim()
  }

  if (num === 0) return "Zero"

  let result = ""
  let rupees = Math.floor(num)
  const paise = Math.round((num - rupees) * 100)

  // Convert rupees
  if (rupees >= 10000000) {
    result += convertHundreds(Math.floor(rupees / 10000000)) + "Crore "
    rupees %= 10000000
  }
  if (rupees >= 100000) {
    result += convertHundreds(Math.floor(rupees / 100000)) + "Lakh "
    rupees %= 100000
  }
  if (rupees >= 1000) {
    result += convertHundreds(Math.floor(rupees / 1000)) + "Thousand "
    rupees %= 1000
  }
  if (rupees > 0) {
    result += convertHundreds(rupees)
  }

  result = result.trim() + " Rupees"

  if (paise > 0) {
    result += " " + convertHundreds(paise) + "Paise"
  }

  return result + " Only"
}

export function InvoiceTemplate({
  order,
  invoiceNumber,
  invoiceDate,
  couponData,
}: InvoiceTemplateProps) {
  // For subscription orders, multiply by delivery count to get total for all deliveries
  const deliveryMultiplier = order.type === "subscription" && order.deliveryCount 
    ? Number(order.deliveryCount) || 1 
    : 1

  // Calculate totals
  const itemsSubtotal = order.items.reduce((acc: number, it) => {
    const qty = Number(it.qty) || 0
    const unitPrice = Number(it.unitPrice) || 0
    return acc + qty * unitPrice * deliveryMultiplier
  }, 0)

  const totalDiscount = order.items.reduce((acc: number, it) => {
    const qty = Number(it.qty) || 0
    const discount = Number(it.discount) || 0
    return acc + discount * qty * deliveryMultiplier
  }, 0)

  const deliveryCharges = Math.max(0, Number(order.deliveryCharges) || 0)
  const couponDiscount = Math.max(
    0,
    Number(order.couponDiscount) || Number(order.couponAmount) || 0,
  )

  // Calculate taxable amount (subtotal after discounts)
  const taxableAmount = itemsSubtotal - totalDiscount - couponDiscount
  
  // Calculate GST (2.5% CGST + 2.5% SGST = 5% total GST)
  const gstRate = 0.025 // 2.5% each for CGST and SGST
  const calculatedCGST = taxableAmount * gstRate
  const calculatedSGST = taxableAmount * gstRate
  
  // Calculate total with GST and delivery charges
  const calculatedTotalWithGST = taxableAmount + calculatedCGST + calculatedSGST + deliveryCharges
  
  // Get the actual order total
  const orderTotal = Number(order.total) || 0
  
  // Determine if we should use calculated GST or if GST is already included in order total
  // If order total matches calculated total with GST, use calculated GST
  // Otherwise, back-calculate GST from the difference
  let finalCGST = calculatedCGST
  let finalSGST = calculatedSGST
  let finalTotal = orderTotal
  
  // Check if order total matches our calculation
  if (Math.abs(orderTotal - calculatedTotalWithGST) <= 1) {
    // Order total matches our calculation, use calculated GST
    finalTotal = calculatedTotalWithGST
  } else {
    // Order total doesn't match, try to back-calculate
    // If the difference is close to GST amount, GST might be included
    const difference = orderTotal - (taxableAmount + deliveryCharges)
    if (difference > 0 && Math.abs(difference - (calculatedCGST + calculatedSGST)) <= 1) {
      // Difference matches GST, use calculated GST
      finalCGST = calculatedCGST
      finalSGST = calculatedSGST
    } else if (Math.abs(orderTotal - (taxableAmount + deliveryCharges)) <= 1) {
      // Order total matches taxable + delivery, no GST
      finalCGST = 0
      finalSGST = 0
    } else {
      // Try to calculate GST from the difference
      // Assume the difference is GST (5% total)
      const gstAmount = orderTotal - (taxableAmount + deliveryCharges)
      if (gstAmount > 0 && gstAmount <= taxableAmount * 0.1) {
        // GST amount seems reasonable (not more than 10% of taxable)
        finalCGST = gstAmount / 2 // Split equally between CGST and SGST
        finalSGST = gstAmount / 2
      } else {
        // Use calculated GST values
        finalCGST = calculatedCGST
        finalSGST = calculatedSGST
        finalTotal = calculatedTotalWithGST
      }
    }
  }
  
  // Ensure final total matches: Subtotal + CGST + SGST + Delivery Charges
  const verifiedTotal = taxableAmount + finalCGST + finalSGST + deliveryCharges
  if (Math.abs(finalTotal - verifiedTotal) > 0.01) {
    finalTotal = verifiedTotal
  }

  // Format order ID
  const orderIdFormatted = `ORD-${order.type === "normal" ? "N" : "S"}-${String(order.id).padStart(6, "0")}`

  // Company details
  const companyDetails = {
    name: "Getinroadz innovations private limited",
    address: "villa 15 Sector 149, Noida, Uttar Pradesh",
    gstin: "09AAHCG0399J1Z6",
    fssai: "12723999000802",
  }

  // PDF-safe inline styles (all using hex colors)
  const containerStyle: React.CSSProperties = {
    fontFamily: "Arial, sans-serif",
    backgroundColor: COLORS.white,
    color: COLORS.black,
    padding: "32px",
    maxWidth: "896px",
    margin: "0 auto",
  }

  const textBlack: React.CSSProperties = { color: COLORS.black }
  const textGray: React.CSSProperties = { color: COLORS.gray600 }
  const borderGray: React.CSSProperties = { borderColor: COLORS.gray300 }
  const bgGray: React.CSSProperties = { backgroundColor: COLORS.gray100 }

  return (
    <>
      <style>{`
        @media print {
          @page {
            margin: 5mm;
            size: A4;
          }
          body {
            margin: 0;
            padding: 0;
            background: white;
          }
          .no-print {
            display: none !important;
          }
          #invoice-template {
            margin: 0 !important;
            padding: 8px !important;
            background: white;
            box-shadow: none;
            max-width: 100% !important;
            font-size: 11px !important;
          }
          #invoice-template * {
            color: #000000 !important;
            background: transparent !important;
          }
          #invoice-template h1 {
            font-size: 20px !important;
            margin: 8px 0 !important;
          }
          #invoice-template img {
            width: 50px !important;
            height: 50px !important;
          }
          #invoice-template > div:first-of-type {
            margin-bottom: 10px !important;
          }
          #invoice-template > div:first-of-type > div {
            margin-bottom: 4px !important;
          }
          #invoice-template > div:nth-of-type(2) {
            margin-bottom: 10px !important;
            gap: 16px !important;
          }
          #invoice-template > div:nth-of-type(2) > div {
            font-size: 11px !important;
          }
          #invoice-template > div:nth-of-type(2) > div > div {
            margin-bottom: 4px !important;
          }
          #invoice-template > div:nth-of-type(3) {
            margin-bottom: 10px !important;
          }
          #invoice-template table {
            font-size: 11px !important;
          }
          #invoice-template table th,
          #invoice-template table td {
            padding: 4px !important;
            font-size: 11px !important;
          }
          #invoice-template table th {
            background-color: #f3f4f6 !important;
            color: #000000 !important;
          }
          #invoice-template > div:nth-of-type(4) {
            margin-bottom: 8px !important;
          }
          #invoice-template > div:nth-of-type(4) > div {
            font-size: 11px !important;
            margin-bottom: 4px !important;
          }
          #invoice-template > div:nth-of-type(5) {
            margin-bottom: 8px !important;
            font-size: 11px !important;
          }
          #invoice-template > div:nth-of-type(6) {
            margin-bottom: 8px !important;
          }
          #invoice-template > div:nth-of-type(6) > div {
            font-size: 11px !important;
          }
          #invoice-template > div:nth-of-type(6) > div > div:first-child > div:first-child {
            font-size: 11px !important;
            margin-bottom: 2px !important;
          }
          #invoice-template > div:nth-of-type(6) > div > div:first-child > div:last-child {
            height: 30px !important;
            width: 150px !important;
          }
          #invoice-template > div:nth-of-type(6) > div > div:last-child {
            font-size: 10px !important;
          }
          #invoice-template > div:last-child {
            padding-top: 8px !important;
          }
          #invoice-template > div:last-child > div:first-child {
            font-size: 11px !important;
            margin-bottom: 4px !important;
          }
          #invoice-template > div:last-child > div:last-child {
            font-size: 11px !important;
          }
          #invoice-template > div:last-child > div:last-child > div {
            margin-bottom: 2px !important;
          }
        }
      `}</style>
      <div id="invoice-template" style={containerStyle}>
        {/* Header with Logo */}
      <div style={{ textAlign: "center", marginBottom: "12px" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "4px", position: "relative" }}>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Image
              src={logo}
              alt="Farm Lokal Logo"
              width={60}
              height={60}
              style={{ borderRadius: "50%" }}
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement
                target.src = "/placeholder.svg"
              }}
            />
          </div>
        </div>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", margin: "8px 0 0 0", ...textBlack }}>
          TAX INVOICE
        </h1>
      </div>

      {/* Invoice Details Section */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "12px" }}>
        {/* Left Column - Invoice To */}
        <div>
          <div style={{ fontSize: "12px", marginBottom: "8px", ...textBlack }}>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Invoice To:</span>{" "}
              <span style={textBlack}>{order.customer.name}</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>GSTIN:</span>{" "}
              <span style={textBlack}>Unregistered</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Order ID:</span>{" "}
              <span style={textBlack}>{orderIdFormatted}</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Document:</span>{" "}
              <span style={textBlack}>INV</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Invoice No:</span>{" "}
              <span style={textBlack}>{invoiceNumber}</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Date of Invoice:</span>{" "}
              <span style={textBlack}>{invoiceDate}</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>HSN Code:</span>{" "}
              <span style={textBlack}>996331</span>
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", ...textBlack }}>Customer Address:</span>{" "}
              <span style={textBlack}>{order.customer.address || "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Right Column - Invoice Issued By */}
        <div>
          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "12px", fontWeight: "600", marginBottom: "2px", ...textBlack }}>
              Invoice issued by Farmlokal on behalf of:
            </div>
            <div style={{ fontSize: "12px", marginBottom: "8px", ...textBlack }}>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Restaurant Name:</span>{" "}
                <span style={textBlack}>null</span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Restaurant GSTIN:</span>{" "}
                <span style={textBlack}></span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Restaurant FSSAI:</span>{" "}
                <span style={textBlack}></span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Address:</span>{" "}
                <span style={textBlack}></span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>State:</span>{" "}
                <span style={textBlack}></span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Place of Supply:</span>{" "}
                <span style={textBlack}></span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Service Description:</span>{" "}
                <span style={textBlack}>Restaurant Service</span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>Category:</span>{" "}
                <span style={textBlack}>B2C</span>
              </div>
              <div style={{ marginBottom: "4px" }}>
                <span style={{ fontWeight: "600", ...textBlack }}>
                  Reverse Charges Applicable:
                </span>{" "}
                <span style={textBlack}>No</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div style={{ marginBottom: "12px" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: `1px solid ${COLORS.gray300}`,
          }}
        >
          <thead>
            <tr style={bgGray}>
              <th
                style={{
                  border: `1px solid ${COLORS.gray300}`,
                  padding: "4px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  ...textBlack,
                }}
              >
                Particulars
              </th>
              <th
                style={{
                  border: `1px solid ${COLORS.gray300}`,
                  padding: "4px",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "600",
                  ...textBlack,
                }}
              >
                Gross Value
              </th>
              <th
                style={{
                  border: `1px solid ${COLORS.gray300}`,
                  padding: "4px",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "600",
                  ...textBlack,
                }}
              >
                Discount
              </th>
              <th
                style={{
                  border: `1px solid ${COLORS.gray300}`,
                  padding: "4px",
                  textAlign: "center",
                  fontSize: "12px",
                  fontWeight: "600",
                  ...textBlack,
                }}
              >
                Type
              </th>
              <th
                style={{
                  border: `1px solid ${COLORS.gray300}`,
                  padding: "4px",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "600",
                  ...textBlack,
                }}
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => {
              const qty = Number(item.qty) || 0
              const unitPrice = Number(item.unitPrice) || 0
              const discount = Number(item.discount) || 0
              const grossValue = qty * unitPrice * deliveryMultiplier
              const itemTotal = grossValue - discount * qty * deliveryMultiplier

              return (
                <tr key={item.id}>
                  <td
                    style={{
                      border: `1px solid ${COLORS.gray300}`,
                      padding: "4px",
                      fontSize: "12px",
                      ...textBlack,
                    }}
                  >
                    {qty} x {item.name}
                    {order.type === "subscription" && order.deliveryCount && order.deliveryCount > 1 ? (
                      <>
                        <br />
                        <span style={{ fontSize: "10px", color: COLORS.gray600 }}>
                          ₹{unitPrice.toFixed(2)} per delivery × {order.deliveryCount} deliveries
                        </span>
                      </>
                    ) : null}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${COLORS.gray300}`,
                      padding: "4px",
                      textAlign: "right",
                      fontSize: "12px",
                      ...textBlack,
                    }}
                  >
                    {grossValue.toFixed(2)}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${COLORS.gray300}`,
                      padding: "4px",
                      textAlign: "right",
                      fontSize: "12px",
                      ...textBlack,
                    }}
                  >
                    {(discount * qty).toFixed(2)}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${COLORS.gray300}`,
                      padding: "4px",
                      textAlign: "center",
                      fontSize: "12px",
                      ...textBlack,
                    }}
                  >
                    {item.productType || ""}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${COLORS.gray300}`,
                      padding: "4px",
                      textAlign: "right",
                      fontSize: "12px",
                      ...textBlack,
                    }}
                  >
                    {itemTotal.toFixed(2)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Summary Section */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
        <div style={{ width: "240px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "4px",
              ...textBlack,
            }}
          >
            <span>Subtotal:</span>
            <span>Rs.{taxableAmount.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "4px",
              ...textBlack,
            }}
          >
            <span>CGST 2.5%:</span>
            <span>Rs.{finalCGST.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "4px",
              ...textBlack,
            }}
          >
            <span>SGST 2.5%:</span>
            <span>Rs.{finalSGST.toFixed(2)}</span>
          </div>
          {deliveryCharges > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                marginBottom: "4px",
                ...textBlack,
              }}
            >
              <span>Delivery Charges:</span>
              <span>Rs.{deliveryCharges.toFixed(2)}</span>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              fontWeight: "600",
              paddingTop: "4px",
              borderTop: `1px solid ${COLORS.gray300}`,
              ...textBlack,
            }}
          >
            <span>Invoice Total:</span>
            <span>Rs.{finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Invoice Total in Words */}
      <div style={{ marginBottom: "10px" }}>
        <div style={{ fontSize: "12px", ...textBlack }}>
          <span style={{ fontWeight: "600" }}>Invoice total in words:</span>{" "}
          {numberToWords(finalTotal)}.
        </div>
      </div>

      {/* Signature Section */}
      <div style={{ marginBottom: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div style={{ fontSize: "12px", fontWeight: "600", marginBottom: "2px", ...textBlack }}>
              Authorized Signature
            </div>
            <div
              style={{
                borderBottom: `1px solid ${COLORS.gray400}`,
                width: "150px",
                height: "30px",
              }}
            ></div>
          </div>
          <div style={{ textAlign: "right", fontSize: "10px", ...textGray }}>
            Digitally Signed by {companyDetails.name}. {invoiceDate}.
          </div>
        </div>
      </div>

      {/* ECO under GST Details */}
      <div style={{ paddingTop: "8px", borderTop: `1px solid ${COLORS.gray300}` }}>
        <div style={{ fontSize: "12px", fontWeight: "600", marginBottom: "4px", ...textBlack }}>
          Details of ECO under GST
        </div>
        <div style={{ fontSize: "12px", ...textBlack }}>
          <div style={{ marginBottom: "2px" }}>
            <span style={{ fontWeight: "600" }}>Name:</span> {companyDetails.name}
          </div>
          <div style={{ marginBottom: "2px" }}>
            <span style={{ fontWeight: "600" }}>Address:</span> {companyDetails.address}
          </div>
          <div style={{ marginBottom: "2px" }}>
            <span style={{ fontWeight: "600" }}>GSTIN:</span> {companyDetails.gstin}
          </div>
          <div style={{ marginBottom: "2px" }}>
            <span style={{ fontWeight: "600" }}>FSSAI:</span> {companyDetails.fssai}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
