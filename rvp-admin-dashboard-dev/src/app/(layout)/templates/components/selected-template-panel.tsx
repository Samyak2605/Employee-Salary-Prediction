"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconMessage,
  IconTemplate,
  IconEye,
  IconPhoto,
  IconVideo,
  IconFile,
  IconAlertCircle,
} from "@tabler/icons-react";
import type { Template } from "@/types/messages";
import { getCategoryColor } from "../utils/template-utils";
import { categories } from "../constants/categories";

interface SelectedTemplatePanelProps {
  template: Template | null;
  onPreview: () => void;
  onConfirmSend: () => void;
}

export function SelectedTemplatePanel({
  template,
  onPreview,
  onConfirmSend,
}: SelectedTemplatePanelProps) {
  if (!template) {
    return (
      <Card className="flex h-full flex-col">
        <CardHeader className="shrink-0">
          <CardTitle className="flex items-center gap-2 text-lg">
            <IconMessage className="h-5 w-5" />
            Selected Template
          </CardTitle>
          <CardDescription>Preview and send to all customers</CardDescription>
        </CardHeader>

        <CardContent
          className="flex flex-1 flex-col items-center justify-center py-8
            text-center"
        >
          <div className="bg-muted mb-4 rounded-full p-4">
            <IconTemplate className="text-muted-foreground h-8 w-8" />
          </div>
          <p className="font-medium">No template selected</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Select a template from the list to preview and send
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="shrink-0">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <IconMessage className="h-4 w-4 sm:h-5 sm:w-5" />
          Selected Template
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Preview and send to all customers
        </CardDescription>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col p-3 sm:p-6">
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div
            className="mb-2 flex flex-wrap items-center gap-1.5 sm:mb-3
              sm:gap-2"
          >
            <Badge
              className={`text-[10px] sm:text-xs
                ${getCategoryColor(template.category)}`}
            >
              {
                categories.find(
                  (c: { id: string; name: string }) =>
                    c.id === template.category,
                )?.name
              }
            </Badge>
            <Badge
              variant={template.status === "APPROVED" ? "default" : "secondary"}
              className={`text-[10px] sm:text-xs ${
                template.status === "APPROVED"
                  ? "bg-green-600 hover:bg-green-700"
                  : template.status === "PENDING"
                    ? "bg-yellow-500 hover:bg-yellow-600"
                    : ""
                }`}
            >
              {template.status}
            </Badge>
            <span className="truncate text-xs font-medium sm:text-sm">
              {template.name}
            </span>
            {template.hasImage && (
              <IconPhoto
                className="h-4 w-4 text-blue-500"
                title="Contains image"
              />
            )}
            {template.hasVideo && (
              <IconVideo
                className="h-4 w-4 text-purple-500"
                title="Contains video"
              />
            )}
            {template.hasDocument && (
              <IconFile
                className="h-4 w-4 text-gray-500"
                title="Contains document"
              />
            )}
          </div>

          <div className="text-muted-foreground mb-3 text-xs">
            <span className="font-medium">Language:</span>{" "}
            {template.languageCode}
          </div>

          {template.status === "PENDING" && (
            <div
              className="mb-3 rounded-lg border border-yellow-200 bg-yellow-50
                p-3"
            >
              <div className="flex gap-2">
                <IconAlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600"
                />
                <div>
                  <p className="text-xs font-medium text-yellow-800">
                    Template is PENDING approval
                  </p>
                  <p className="text-xs text-yellow-600">
                    Only APPROVED templates can be sent. Please wait for
                    Facebook to approve this template.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mb-4 rounded-lg bg-gray-50 p-3">
            {template.hasImage && template.imageUrl && (
              <div
                className="mb-3 overflow-hidden rounded-lg border
                  border-gray-200"
              >
                <img
                  src={template.imageUrl}
                  alt="Template header"
                  className="h-auto max-h-48 w-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="flex items-center justify-center bg-gray-200 h-32">
                          <div class="text-center">
                            <svg class="h-8 w-8 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p class="text-xs text-gray-500">Image preview unavailable</p>
                          </div>
                        </div>
                      `;
                    }
                  }}
                />
              </div>
            )}
            {template.hasImage && !template.imageUrl && (
              <div
                className="mb-3 flex h-32 items-center justify-center rounded-lg
                  border-2 border-dashed border-gray-300 bg-gray-200"
              >
                <div className="text-center">
                  <IconPhoto className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                  <p className="text-xs text-gray-500">
                    Image will be displayed here
                  </p>
                </div>
              </div>
            )}
            {template.hasVideo && (
              <div
                className="mb-3 flex h-32 items-center justify-center rounded-lg
                  border-2 border-dashed border-gray-300 bg-gray-200"
              >
                <div className="text-center">
                  <IconVideo className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                  <p className="text-xs text-gray-500">
                    Video will be displayed here
                  </p>
                </div>
              </div>
            )}
            {template.hasDocument && (
              <div
                className="mb-3 flex h-32 items-center justify-center rounded-lg
                  border-2 border-dashed border-gray-300 bg-gray-200"
              >
                <div className="text-center">
                  <IconFile className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                  <p className="text-xs text-gray-500">
                    Document will be displayed here
                  </p>
                </div>
              </div>
            )}
            <p className="text-sm whitespace-pre-wrap">
              {template.content.replace(/\[Button:.*?\]/g, "").trim()}
            </p>
            {template.hasButtons && template.buttons && (
              <div className="mt-3 border-t border-gray-200 pt-3">
                <p className="text-muted-foreground mb-2 text-xs font-medium">
                  Buttons:
                </p>
                <div className="flex flex-wrap gap-2">
                  {template.buttons.map((btn, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {btn.type === "URL" && btn.text ? (
                        <span>{btn.text}</span>
                      ) : (
                        <span>{btn.type}</span>
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mb-4">
            <p className="text-muted-foreground mb-2 text-xs font-medium">
              VARIABLES USED
            </p>
            <div className="flex flex-wrap gap-1.5">
              {template.variables.map((variable) => (
                <Badge key={variable} variant="secondary" className="text-xs">
                  {`{{${variable}}}`}
                </Badge>
              ))}
            </div>
          </div>

          <div
            className="mb-4 rounded-lg border border-orange-200 bg-orange-50
              p-3"
          >
            <div className="flex gap-2">
              <IconAlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-orange-600"
              />
              <div>
                <p className="text-xs font-medium text-orange-800">
                  Variables will be replaced
                </p>
                <p className="text-xs text-orange-600">
                  Customer-specific data will be filled automatically
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 shrink-0 border-t pt-4">
          <Button
            className="w-full bg-green-600 hover:bg-green-700"
            size="lg"
            onClick={onPreview}
            disabled={template.status !== "APPROVED"}
            title={
              template.status !== "APPROVED"
                ? "Only APPROVED templates can be sent"
                : ""
            }
          >
            <IconEye className="mr-2 h-4 w-4" />
            Preview and Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
