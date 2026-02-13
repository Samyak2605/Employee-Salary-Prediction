"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconCheck, IconEye, IconVideo, IconFile } from "@tabler/icons-react";
import type { Template } from "@/types/messages";
import { getCategoryColor } from "../utils/template-utils";
import { categories } from "../constants/categories";
import { getCategoryIcon } from "./template-list";

interface TemplateCardProps {
  template: Template;
  isSelected: boolean;
  onSelect: (template: Template) => void;
  onPreview: (template: Template) => void;
}

export function TemplateCard({ template, isSelected, onSelect, onPreview }: TemplateCardProps) {
  const CategoryIcon = getCategoryIcon(template.category);

  return (
    <div
      onClick={() => onSelect(template)}
      className={`relative p-2.5 xs:p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md flex flex-col h-full min-h-[160px] xs:min-h-[180px] ${
        isSelected
          ? "border-green-500 bg-green-50 shadow-md"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      {isSelected && (
        <div className="absolute top-2 right-2 rounded-full bg-green-500 p-1 z-10">
          <IconCheck className="h-3 w-3 text-white" />
        </div>
      )}

      <div className="flex items-start gap-2 mb-2">
        <div className={`p-1.5 rounded ${getCategoryColor(template.category)} shrink-0`}>
          <CategoryIcon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-medium text-sm truncate">{template.name}</h3>
            {template.hasVideo && (
              <IconVideo className="h-3 w-3 text-purple-500" title="Contains video" />
            )}
            {template.hasDocument && (
              <IconFile className="h-3 w-3 text-gray-500" title="Contains document" />
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="outline" className={`text-[10px] ${getCategoryColor(template.category)}`}>
              {categories.find((c: { id: string; name: string }) => c.id === template.category)?.name || template.category}
            </Badge>
            <Badge 
              variant="outline" 
              className={`text-[10px] ${
                template.status === "APPROVED" 
                  ? "bg-green-100 text-green-700 border-green-300" 
                  : template.status === "PENDING"
                  ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                  : ""
              }`}
            >
              {template.status}
            </Badge>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-1 whitespace-pre-wrap mb-2 flex-1">
        {template.content.replace(/\[Image\]|\[Video\]|\[Document\]|\[Button:.*?\]/g, "").trim()}
      </p>

      <div className="flex items-center justify-between mt-auto pt-2 border-t">
        <span className="text-[10px] text-muted-foreground">
          {template.variables.length} variable{template.variables.length !== 1 ? "s" : ""}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(template);
          }}
        >
          <IconEye className="h-3 w-3 mr-1" />
          Preview
        </Button>
      </div>
    </div>
  );
}

