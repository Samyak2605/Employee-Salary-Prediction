"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DialogTitle } from "@radix-ui/react-dialog"
import Image from "next/image"
import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { Order } from "../../../../types/order"
import { ORDER_STATUS_COLORS, STATUS_LABEL } from "./status-badge"
import { OrderStatus } from "@/types/customer"
import { fetchPaymentMethods } from "@/lib/api/payment-method"
import { fetchCouponById } from "@/lib/api/coupons"
import { InvoiceDialog } from "./invoice-dialog"
import logo from "../../../../../public/logo.png"

type Props = {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewOrderDialog({ order, open, onOpenChange }: Props) {
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false)

  const { data: paymentMethods = [] } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: fetchPaymentMethods,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Fetch coupon details if couponId exists
  const couponId = order?.couponId ? Number(order.couponId) : null
  const { data: couponData } = useQuery({
    queryKey: ["coupon", couponId],
    queryFn: () => couponId ? fetchCouponById(couponId) : null,
    enabled: !!couponId && couponId > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  const paymentMethodsMap = useMemo(() => {
    const map: Record<number, string> = {}
    paymentMethods.forEach((pm) => {
      map[pm.id] = pm.title
    })
    return map
  }, [paymentMethods])

  const getPaymentMethodName = (paymentMethodId: string | number | undefined): string | undefined => {
    if (!paymentMethodId) return undefined
    
    const id = typeof paymentMethodId === 'string' ? parseInt(paymentMethodId, 10) : paymentMethodId
    
    return paymentMethodsMap[id] || `Method ${id}`
  }

  if (!order) return null

  const created = new Date(order.orderDate)
  const deliveryDate = new Date(order.deliveryDate ?? order.nextDeliveryDate ?? order.orderDate)
  
  // For subscription orders, multiply by delivery count to get total for all deliveries
  const deliveryMultiplier = order.type === "subscription" && order.deliveryCount 
    ? Number(order.deliveryCount) || 1 
    : 1

  // Calculate items subtotal with error handling
  const itemsSubtotal = (order.items || []).reduce((acc: number, it) => {
    const qty = Number(it.qty) || 0
    const unitPrice = Number(it.unitPrice) || 0
    return acc + (qty * unitPrice * deliveryMultiplier)
  }, 0)
  
  // Calculate total discount from items with error handling
  const totalDiscount = (order.items || []).reduce((acc: number, it) => {
    const qty = Number(it.qty) || 0
    const discount = Number(it.discount) || 0
    return acc + (discount * qty * deliveryMultiplier)
  }, 0)
  
  // Get delivery charges with error handling
  const deliveryCharges = Math.max(0, Number(order.deliveryCharges) || 0)
  
  // Get coupon discount with error handling
  const couponDiscount = Math.max(0, Number(order.couponDiscount) || Number(order.couponAmount) || 0)
  const hasCouponDiscount = couponDiscount > 0
  
  // Calculate total: subtotal - discounts + delivery charges
  const calculatedTotal = Math.max(0, itemsSubtotal - totalDiscount - couponDiscount + deliveryCharges)
  
  // If there are no items but order has a total, use calculated total (0) to avoid showing incorrect amount
  const hasItems = order.items && order.items.length > 0
  const orderTotal = Number(order.total) || 0
  
  // Use calculated total if:
  // 1. There are no items (itemsSubtotal is 0 and no items exist)
  // 2. Or if order.total differs significantly from calculated total (more than 1 rupee difference)
  const totalToDisplay = !hasItems 
    ? calculatedTotal 
    : Math.abs(orderTotal - calculatedTotal) <= 1 
      ? orderTotal 
      : calculatedTotal

  return (
    <>
      <style jsx global>{`
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thin::-webkit-scrollbar {
          height: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 10px;
          margin: 0 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
          transition: background 0.2s ease;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
        .scrollbar-track-gray-100 {
          scrollbar-color: #d1d5db #f3f4f6;
        }
        
        /* Smooth scroll behavior */
        .scroll-smooth {
          scroll-behavior: smooth;
        }
        
        /* Enhanced snap behavior */
        .snap-x {
          scroll-snap-type: x mandatory;
        }
        
        .snap-start {
          scroll-snap-align: start;
        }
      `}</style>
      
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl w-full max-h-[95vh] overflow-hidden p-0 gap-0">
          {/* Header */}
          <div className="bg-emerald-500 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image
                src={logo}
                alt="logo"
                width={48}
                height={48}
                className="rounded-full p-1"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement
                  target.src = "/placeholder.svg"
                }}
              />
              <DialogTitle className="text-lg font-semibold">View Order</DialogTitle>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto max-h-[calc(95vh-80px)]">
            <div className="px-6 py-5 space-y-5 ">
              {/* Order Info & Customer */}
              <div className=" rounded-lg p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Order # {order.id}</div>
                    <Badge
                      variant="secondary"
                      className={`rounded-full border ${ORDER_STATUS_COLORS[order.status]}`}
                    >
                      {STATUS_LABEL[order.status]}
                    </Badge>
                    {order.reason && (
                      <div className="mt-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                        <span className="font-medium">Reason:</span> {order.reason}
                      </div>
                    )}
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="gap-2 border"
                    onClick={() => setInvoiceDialogOpen(true)}
                  >
                    Print Invoice
                  </Button>
                </div>

                <div className="text-sm text-gray-600 mb-1">
                  Created: {created.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
                
                {order.type === "normal" && (
                  <div className="text-sm text-gray-600 mb-1">
                    Delivery: {deliveryDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </div>
                )}

                <Separator className="my-4" />

                <div>
                  <div className="font-semibold text-lg mb-1">{order.customer.name}</div>
                  {order.customer.mobile && (
                    <div className="text-sm text-gray-600">{order.customer.mobile}</div>
                  )}
                </div>
              </div>

              {/* Subscription Delivery Dates */}
              {order.type === "subscription" && order.deliveries && order.deliveries.length > 0 && (
                <div className=" rounded-lg p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="font-semibold">Delivery Slot</div>
                    {order.deliveryCount !== undefined && (
                      <div className="text-sm text-gray-600">
                        Total Deliveries: <span className="font-semibold text-gray-900">{order.deliveryCount}</span>
                      </div>
                    )}
                  </div>
                  <div className="relative group">
                    <div 
                      className="flex gap-3 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400"
                      onWheel={(e) => {
                        const container = e.currentTarget
                        const scrollAmount = e.deltaY
                        
                        container.scrollBy({
                          left: scrollAmount,
                          behavior: 'auto'
                        })
                        
                        e.preventDefault()
                      }}
                      style={{
                        scrollBehavior: 'smooth',
                        WebkitOverflowScrolling: 'touch'
                      }}
                    >
{order.deliveries.map((delivery: any, idx: number) => {
  // Validate and parse date with fallback
  const deliveryDateStr = delivery.date || order.orderDate;
  const d = deliveryDateStr ? new Date(deliveryDateStr) : new Date(order.orderDate);
  const isValidDate = !isNaN(d.getTime());
  
  // Use fallback date if invalid
  const dateToUse = isValidDate ? d : new Date(order.orderDate);
  
  const dayName = isValidDate 
    ? dateToUse.toLocaleDateString("en-US", { weekday: "short" })
    : "N/A";
  const day = isValidDate ? dateToUse.getDate() : "N/A";
  const month = isValidDate 
    ? dateToUse.toLocaleDateString("en-US", { month: "short" })
    : "N/A";

  // Calculate quantity with proper error handling
  const totalQty = order.items?.reduce((sum: number, item: any) => {
    const qty = Number(item?.qty) || 0;
    return sum + (isNaN(qty) ? 0 : qty);
  }, 0) || 0;

  const slot = order.items?.[0]?.preferredTiming || "MORNING";
  const status = delivery.status as OrderStatus || "pending";
  const statusColor =
    ORDER_STATUS_COLORS[status] ?? "border border-gray-300 bg-gray-100 text-gray-500";

  // Handle updatedAt with validation
  let updatedAtDisplay = "N/A";
  if (delivery.updatedAt) {
    const updatedDate = new Date(delivery.updatedAt);
    if (!isNaN(updatedDate.getTime())) {
      updatedAtDisplay = updatedDate.toLocaleString();
    }
  }

  return (
    <div
      key={idx}
      className={`w-[140px] min-w-[140px] snap-start rounded-lg p-2 shadow-sm
        hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer
        ${statusColor}
      `}
    >
      Date
      <div className="text-xs font-semibold mb-1">
        {isValidDate ? `${day} ${month} (${dayName})` : "Date not available"}
      </div>

      {/* Quantity */}
      <div className="text-[10px] opacity-80 mb-1">
        Qty: {totalQty}
      </div>

      {/* Slot */}
      <div className="flex items-center gap-1 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-current" />
        <span className="text-[10px] font-medium uppercase">{slot}</span>
      </div>

      {/* Status */}
      <div className="text-[10px] font-semibold mb-1">
        Status: {status.charAt(0).toUpperCase() + status.slice(1)}
      </div>

      {/* Last Update */}
      <div className="text-[9px] opacity-70">
        {updatedAtDisplay}
      </div>
    </div>
  );
})}


                    </div>
                    
                    {/* Left Arrow Button */}
                    {order.deliveries.length > 4 && (
                      <>
                        <button
                          onClick={(e) => {
                            const container = e.currentTarget.parentElement?.querySelector('.overflow-x-auto') as HTMLElement
                            if (container) {
                              const cardWidth = container.querySelector('div')?.offsetWidth || 0
                              const gap = 12
                              const scrollAmount = (cardWidth + gap) * 2
                              
                              container.scrollBy({ 
                                left: -scrollAmount, 
                                behavior: 'smooth' 
                              })
                            }
                          }}
                          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 bg-white rounded-full shadow-lg p-2.5 hover:bg-gray-50 hover:shadow-xl transition-all duration-200 opacity-0 group-hover:opacity-100 z-10 border border-gray-200"
                          aria-label="Scroll left"
                        >
                          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                        
                        {/* Right Arrow Button */}
                        <button
                          onClick={(e) => {
                            const container = e.currentTarget.parentElement?.querySelector('.overflow-x-auto') as HTMLElement
                            if (container) {
                              const cardWidth = container.querySelector('div')?.offsetWidth || 0
                              const gap = 12
                              const scrollAmount = (cardWidth + gap) * 2
                              
                              container.scrollBy({ 
                                left: scrollAmount, 
                                behavior: 'smooth' 
                              })
                            }
                          }}
                          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 rounded-full shadow-lg p-2.5 hover:bg-gray-50 hover:shadow-xl transition-all duration-200 opacity-0 group-hover:opacity-100 z-10 border border-gray-200"
                          aria-label="Scroll right"
                        >
                          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Products */}
              <div className=" rounded-lg p-5 shadow-sm">
                <div className="font-semibold mb-4">
                  Product
                  <span className="float-right">Price</span>
                </div>
                
                <div className="space-y-4">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((it) => (
                      <div key={it.id} className="flex items-start gap-3">
                        <div className="w-[50px] h-[50px] shrink-0 rounded-md overflow-hidden bg-gray-100">
                          <Image
                            src={it.img || "/placeholder.svg"}
                            alt={it.name}
                            width={50}
                            height={50}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget as HTMLImageElement
                              target.src = "/placeholder.svg"
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm">
                            {it.name && it.name !== "undefined" ? it.name : "Unknown Product"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {order.type === "subscription" && order.deliveryCount && order.deliveryCount > 1 ? (
                              <>
                                Qty: {Number(it.qty) || 0} × ₹{Number(it.unitPrice) || 0} per delivery × {order.deliveryCount} deliveries
                                <div className="text-xs text-gray-400 mt-0.5">
                                  (₹{((Number(it.qty) || 0) * (Number(it.unitPrice) || 0)).toFixed(2)} per delivery)
                                </div>
                              </>
                            ) : (
                              <>Qty: {Number(it.qty) || 0} × ₹{Number(it.unitPrice) || 0}</>
                            )}
                          </div>
                        </div>
                        <div className="font-medium text-sm text-right">
                          <div>₹ {((Number(it.qty) || 0) * (Number(it.unitPrice) || 0) * deliveryMultiplier).toFixed(2)}</div>
                          {order.type === "subscription" && order.deliveryCount && order.deliveryCount > 1 && (
                            <div className="text-xs text-gray-400 font-normal">
                              ({order.deliveryCount} deliveries)
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500 text-sm">
                      No products found in this order.
                    </div>
                  )}
                </div>

                <Separator className="my-4" />

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="flex-1">Items Subtotal</span>
                    <span className="font-medium">₹ {itemsSubtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex items-start gap-2">
                    <Image
                      src="/icons/discount.svg"
                      alt="discount"
                      width={20}
                      height={20}
                      className=" mt-0.5"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement
                        target.style.display = "none"
                      }}
                    />
                    <span className="flex-1">Discount</span>
                    <span className={`font-medium ${totalDiscount > 0 ? 'text-green-600' : ''}`}>
                      {totalDiscount > 0 ? `- ₹ ${totalDiscount.toFixed(2)}` : '₹ 0.00'}
                    </span>
                  </div>

                  {hasCouponDiscount && (
                    <div className="flex items-start gap-2">
                      <Image
                        src="/icons/coupon.svg"
                        alt="coupon"
                        width={20}
                        height={20}
                        className="shrink-0 mt-0.5"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement
                          target.style.display = "none"
                        }}
                      />
                      <span className="flex-1">Coupon Discount</span>
                      <span className="font-medium text-green-600">- ₹ {couponDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <Image
                      src="/icons/delivery.svg"
                      alt="delivery"
                      width={20}
                      height={20}
                      className="mt-0.5"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement
                        target.style.display = "none"
                      }}
                    />
                    <span className="flex-1">Delivery Charges</span>
                    <span className="font-medium">₹ {deliveryCharges.toFixed(2)}</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex items-center justify-between font-semibold text-base">
                  <span>Total ₹</span>
                  <span>{totalToDisplay.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Details */}
              <div className=" rounded-lg p-5 shadow-sm">
                <div className="font-semibold mb-3">Payment Details</div>
                <div className="text-sm text-gray-600 space-y-2">
                  <div>
                    <span className="font-medium">Method: </span>
                    {order.paymentMethod ? (
                      getPaymentMethodName(order.paymentMethod) || `Method ${order.paymentMethod}`
                    ) : (
                      <span className="text-gray-500">N/A</span>
                    )}
                  </div>
                  <div>
                    <span className="font-medium">Transaction ID: </span>
                    <span className="font-mono text-xs break-all">
                      {order.transactionId || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Coupon Details */}
              <div className=" rounded-lg p-5 shadow-sm">
                <div className="font-semibold mb-3">Coupon Details</div>
                <div className="text-sm text-gray-600 space-y-2">
                  {couponData && couponId && couponId > 0 ? (
                    <>
                      <div>
                        <span className="font-medium">Coupon Name: </span>
                        {couponData.title || couponData.code || `Coupon #${couponId}`}
                      </div>
                      {couponData.code && (
                        <div>
                          <span className="font-medium">Coupon Code: </span>
                          <span className="font-mono">{couponData.code}</span>
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Coupon Amount: </span>
                        <span className={`font-medium ${couponDiscount > 0 ? 'text-green-600' : ''}`}>
                          {couponDiscount > 0 ? `- ₹ ${couponDiscount.toFixed(2)}` : '₹ 0.00'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500 italic">Coupon not added</div>
                  )}
                </div>
              </div>

              {/* Shipping Details */}
              <div className="rounded-lg p-5 shadow-sm">
                <div className="font-semibold mb-3">Shipping Details</div>
                <div className="text-sm text-gray-600">
                  {order.customer.address || "No address provided"}
                </div>
              </div>

              {/* Comments Section */}
              {order.comments && (
                <div className=" rounded-lg p-5 shadow-sm">
                  <div className="font-semibold mb-3">Comments</div>
                  <div className="text-sm text-gray-600">
                    {order.comments}
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Dialog */}
      <InvoiceDialog
        order={order}
        open={invoiceDialogOpen}
        onOpenChange={setInvoiceDialogOpen}
        couponData={couponData || null}
      />
    </>
  )
}