"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  IconEye,
  IconSend,
  IconPhoto,
  IconVideo,
  IconFile,
  IconUsers,
} from "@tabler/icons-react";
import type { Template } from "@/types/messages";
import { TemplateVariableMapper } from "./template-variable-mapper";
import { CustomerSelector } from "./customer-selector";
import type { VariableMapping } from "../utils/variable-resolver";

export interface CustomerFilters {
  customerIds: string[];
  sendToAll: boolean;
}

interface TemplatePreviewDialogProps {
  template: Template | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmSend: (mappings: VariableMapping[], customerFilters: CustomerFilters) => void;
}

export function TemplatePreviewDialog({
  template,
  open,
  onOpenChange,
  onConfirmSend,
}: TemplatePreviewDialogProps) {
  const [mappings, setMappings] = useState<VariableMapping[]>([]);
  const [sendToAll, setSendToAll] = useState(true);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);

  // Get the original template text with variables intact (no replacement)
  const previewContent = useMemo(() => {
    if (!template) return "";
    
    // Get the body text from template (remove button markers but keep variables)
    const bodyText = template.content.replace(/\[Button:.*?\]/g, "").trim();
    
    return bodyText;
  }, [template]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setSendToAll(true);
      setSelectedCustomerIds([]);
    }
  }, [open]);

  // Get customer filters
  const getCustomerFilters = (): CustomerFilters => {
    return {
      customerIds: sendToAll ? [] : selectedCustomerIds,
      sendToAll,
    };
  };

  // Get count of customers that will receive the template
  const getCustomerCount = (): string => {
    if (sendToAll) {
      return "All customers";
    }
    return selectedCustomerIds.length > 0
      ? `${selectedCustomerIds.length} customer(s)`
      : "No customers selected";
  };

  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[95vw] h-[95vh] max-h-[95vh] flex flex-col p-3 xs:p-4 sm:p-5 md:p-6">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <IconEye className="h-4 w-4 sm:h-5 sm:w-5" />
            Template Preview & Variable Mapping
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {template.name} - Configure variables and preview the template
          </DialogDescription>
        </DialogHeader>

                 <div className="flex-1 min-h-0 overflow-hidden flex flex-col md:flex-row gap-3 xs:gap-4 mt-3 xs:mt-4">
          {/* Left Side - Variable Mapping & Customer Selection */}
          <div className="w-full lg:w-1/2 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 min-h-0 overflow-y-auto space-y-4">
              {/* Customer Selection Section */}
              <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                <div className="flex items-center gap-2">
                  <IconUsers className="h-4 w-4 text-green-600" />
                  <h3 className="text-sm font-semibold">Customer Selection</h3>
                </div>
                
                {/* Send To All Toggle */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="sendToAll"
                    checked={sendToAll}
                    onChange={(e) => setSendToAll(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <Label htmlFor="sendToAll" className="text-sm font-medium cursor-pointer">
                    Send to All Customers
                  </Label>
                </div>

                {!sendToAll && (
                  <div className="space-y-3 pt-2">
                    {/* Customer Selector */}
                    <CustomerSelector
                      selectedCustomerIds={selectedCustomerIds}
                      onSelectionChange={setSelectedCustomerIds}
                      disabled={sendToAll}
                    />
                  </div>
                )}

                {sendToAll && (
                  <div className="pt-2">
                    <Badge variant="default" className="text-xs bg-green-600">
                      {getCustomerCount()}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Variable Mapping Section */}
              <div>
                <TemplateVariableMapper
                  template={template}
                  mappings={mappings}
                  onMappingsChange={setMappings}
                />
              </div>
            </div>
          </div>

          {/* Right Side - Preview */}
          <div className="w-full lg:w-1/2 flex flex-col min-h-0 overflow-hidden">
            <div className="mb-2">
              <p className="text-xs font-medium text-muted-foreground">
                Template Preview
              </p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <div className="bg-[#e5ddd5] rounded-lg p-3 sm:p-4 md:p-6">
                <div className="bg-white rounded-lg p-3 sm:p-4 shadow-sm max-w-[85%] sm:max-w-[75%] md:max-w-[65%]">
                  {template.hasImage && template.imageUrl && (
                    <div className="mb-2 sm:mb-3 rounded-lg overflow-hidden border border-gray-200">
                      <img 
                        src={template.imageUrl} 
                        alt="Template header" 
                        className="w-full h-auto max-h-[200px] sm:max-h-[300px] md:max-h-[400px] object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  {template.hasImage && !template.imageUrl && (
                    <div className="mb-2 flex items-center justify-center bg-gray-100 rounded-lg h-32 border border-gray-200">
                      <div className="text-center">
                        <IconPhoto className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                        <p className="text-[10px] text-gray-500">Image</p>
                      </div>
                    </div>
                  )}
                  {template.hasVideo && (
                    <div className="mb-2 flex items-center justify-center bg-gray-100 rounded-lg h-32 border border-gray-200">
                      <div className="text-center">
                        <IconVideo className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                        <p className="text-[10px] text-gray-500">Video</p>
                      </div>
                    </div>
                  )}
                  {template.hasDocument && (
                    <div className="mb-2 flex items-center justify-center bg-gray-100 rounded-lg h-32 border border-gray-200">
                      <div className="text-center">
                        <IconFile className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                        <p className="text-[10px] text-gray-500">Document</p>
                      </div>
                    </div>
                  )}
                  <p className="text-xs sm:text-sm md:text-base whitespace-pre-wrap wrap-break-word">
                    {previewContent}
                  </p>
                  {template.hasButtons && template.buttons && (
                    <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-200">
                      {template.buttons.map((btn, idx) => (
                        btn.type === "URL" && btn.text ? (
                          <div key={idx} className="mt-1 text-xs sm:text-sm text-blue-600 underline break-all">
                            {btn.text}
                          </div>
                        ) : null
                      ))}
                    </div>
                  )}
                  <p className="text-[10px] sm:text-xs text-gray-400 text-right mt-1 sm:mt-2">
                    {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter
          className="mt-3 shrink-0 flex-col gap-2 sm:mt-4 sm:flex-row"
        >
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Close
          </Button>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 sm:w-auto"
            onClick={() => {
              const customerFilters = getCustomerFilters();
              
              // Validate: If not sending to all, must have at least one customer selected
              if (!sendToAll && customerFilters.customerIds.length === 0) {
                return; // Don't close or send if no customers selected
              }
              
              onOpenChange(false);
              onConfirmSend(mappings, customerFilters);
            }}
            disabled={
              (template.variables.length > 0 && mappings.length === 0) ||
              (!sendToAll && selectedCustomerIds.length === 0)
            }
          >
            <IconSend className="mr-2 h-4 w-4" />
            {sendToAll ? "Send to All" : "Send to Selected"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
