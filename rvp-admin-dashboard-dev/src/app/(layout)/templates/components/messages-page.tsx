"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { sendTemplateToAllCustomers } from "@/actions/messages";
import type { Template } from "@/types/messages";
import type { FacebookTemplate } from "@/types/messages";
import type { VariableMapping } from "../utils/variable-resolver";
import { TemplateList } from "./template-list";
import { SelectedTemplatePanel } from "./selected-template-panel";
import { SendResultBanner } from "./send-result-banner";
import { TemplatePreviewDialog, type CustomerFilters } from "./template-preview-dialog";
import { ConfirmSendDialog } from "./confirm-send-dialog";
import { useMessages } from "../hooks/useMessages";

interface SendResult {
  success: boolean;
  totalSent: number;
  totalFailed: number;
  results: {
    phoneNumber: string;
    success: boolean;
    messageId?: string;
    error?: string;
  }[];
}

export default function MessagesPage() {
  // Use TanStack Query hook for fetching templates
  const {
    templates,
    facebookTemplates,
    isLoading,
    isError,
    error,
    refetch,
  } = useMessages();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [originalFacebookTemplate, setOriginalFacebookTemplate] = useState<FacebookTemplate | null>(null);
  const [variableMappings, setVariableMappings] = useState<VariableMapping[]>([]);
  const [customerFilters, setCustomerFilters] = useState<CustomerFilters>({
    customerIds: [],
    sendToAll: true,
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendResult, setSendResult] = useState<SendResult | null>(null);

  // Show toast error when fetch fails
  useEffect(() => {
    if (isError && error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch templates";
      toast.error(errorMessage);
    }
  }, [isError, error]);

  const handleRetry = () => {
    // Refetch templates using TanStack Query
    refetch();
  };

  // Memoize Facebook template lookup to prevent unnecessary re-renders
  const selectedTemplateId = selectedTemplate?.id;
  const selectedTemplateName = selectedTemplate?.whatsappTemplate;
  
  // Use useMemo to find the Facebook template only when dependencies change
  const foundFacebookTemplate = useMemo(() => {
    if (selectedTemplate && facebookTemplates.length > 0) {
      return facebookTemplates.find(
        (t) => t.name === selectedTemplate.whatsappTemplate
      ) || null;
    }
    return null;
  }, [selectedTemplate?.whatsappTemplate, facebookTemplates.length, selectedTemplate?.id]);

  // Update original Facebook template when found template changes
  useEffect(() => {
    setOriginalFacebookTemplate(foundFacebookTemplate);
    
    // Clear variable mappings when template is deselected
    if (!selectedTemplate) {
      setVariableMappings([]);
    }
  }, [foundFacebookTemplate, selectedTemplate]);

  const handleSendToAll = async () => {
    if (!selectedTemplate) return;

    // Safety check: Only allow sending APPROVED templates
    if (selectedTemplate.status !== "APPROVED") {
      toast.error(`Cannot send template: Template status is ${selectedTemplate.status}. Only APPROVED templates can be sent.`);
      return;
    }

    // Check if variables exist but no mappings configured
    if (selectedTemplate.variables.length > 0 && variableMappings.length === 0) {
      toast.error("Please configure variable mappings in the preview dialog before sending.");
      setPreviewOpen(true);
      return;
    }

    setSending(true);
    setSendResult(null);

    try {
      // If variable mappings exist, use them; otherwise use static components
      let components = undefined;
      
      if (selectedTemplate.hasImage && selectedTemplate.imageUrl && variableMappings.length === 0) {
        // Only use static image header if no variable mappings
        components = [
          {
            type: "header",
            parameters: [
              {
                type: "image",
                image: {
                  link: selectedTemplate.imageUrl,
                },
              },
            ],
          },
        ];
      }

      const result = await sendTemplateToAllCustomers(
        selectedTemplate.whatsappTemplate,
        selectedTemplate.languageCode,
        components,
        variableMappings.length > 0 ? variableMappings : undefined,
        originalFacebookTemplate || undefined,
        customerFilters
      );

      setSendResult(result);
      setConfirmOpen(false);

      if (result.success) {
        setSent(true);
        toast.success(`Template sent to ${result.totalSent} customers!`);
      } else if (result.totalSent > 0) {
        setSent(true);
        toast.warning(
          `Sent to ${result.totalSent} customers, ${result.totalFailed} failed`
        );
      } else {
        toast.error("Failed to send templates");
      }

      // Reset after showing success
      setTimeout(() => {
        setSent(false);
        setSelectedTemplate(null);
        setVariableMappings([]);
        setSendResult(null);
      }, 5000);
    } catch (error) {
      console.error("Send error:", error);
      toast.error("Failed to send messages");
    } finally {
      setSending(false);
    }
  };

  const handlePreviewConfirmSend = (mappings: VariableMapping[], filters: CustomerFilters) => {
    setVariableMappings(mappings);
    setCustomerFilters(filters);
    setPreviewOpen(false);
    setConfirmOpen(true);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] xs:h-[calc(100vh-60px)] sm:h-[calc(100vh-64px)] md:h-[calc(100vh-68px)] overflow-hidden">
      {/* Success/Result Message */}
      {sent && sendResult && (
        <SendResultBanner
          result={sendResult}
          onDismiss={() => {
            setSent(false);
            setSendResult(null);
          }}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2 xs:gap-3 sm:gap-4 overflow-hidden p-2 xs:p-3 sm:p-4">
        {/* Left Panel - Template Selection */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden w-full lg:w-auto lg:flex-[1_1_0%]">
          <TemplateList
            templates={templates}
            loading={isLoading}
            error={error?.message || null}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedTemplate={selectedTemplate}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onTemplateSelect={setSelectedTemplate}
            onTemplatePreview={(template) => {
              setSelectedTemplate(template);
              setPreviewOpen(true);
            }}
            onRetry={handleRetry}
          />
        </div>

        {/* Right Panel - Selected Template & Actions */}
        <div className="w-full lg:w-[320px] xl:w-[350px] 2xl:w-[400px] shrink-0 mt-0 lg:mt-0">
          <SelectedTemplatePanel
            template={selectedTemplate}
            onPreview={() => setPreviewOpen(true)}
            onConfirmSend={() => setConfirmOpen(true)}
          />
        </div>
      </div>

      {/* Preview Dialog */}
      <TemplatePreviewDialog
        template={selectedTemplate}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        onConfirmSend={handlePreviewConfirmSend}
      />

      {/* Confirmation Dialog */}
      <ConfirmSendDialog
        template={selectedTemplate}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        sending={sending}
        onConfirm={handleSendToAll}
        customerFilters={customerFilters}
      />
    </div>
  );
}
