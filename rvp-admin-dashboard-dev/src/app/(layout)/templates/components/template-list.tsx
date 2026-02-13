"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  IconTemplate,
  IconSearch,
  IconAlertCircle,
  IconLoader2,
} from "@tabler/icons-react";
import { categories } from "../constants/categories";
import { TemplateCard } from "./template-card";
import type { Template, Category } from "@/types/messages";
import { IconGift, IconShoppingCart, IconBell } from "@tabler/icons-react";

export function getCategoryIcon(categoryId: string) {
  const category = categories.find((c) => c.id === categoryId);
  return category?.icon || IconTemplate;
}

interface TemplateListProps {
  templates: Template[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  selectedTemplate: Template | null;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onTemplateSelect: (template: Template) => void;
  onTemplatePreview: (template: Template) => void;
  onRetry?: () => void;
}

export function TemplateList({
  templates,
  loading,
  error,
  searchQuery,
  selectedCategory,
  selectedTemplate,
  onSearchChange,
  onCategoryChange,
  onTemplateSelect,
  onTemplatePreview,
  onRetry,
}: TemplateListProps) {
  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <Card className="flex flex-1 flex-col overflow-hidden">
      <CardHeader className="shrink-0 pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4
                -translate-y-1/2"
            />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div
          className="scrollbar-hide mt-2 flex gap-1.5 overflow-x-auto pb-1
            sm:mt-3 sm:gap-2"
        >
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Button
                key={category.id}
                variant={
                  selectedCategory === category.id ? "default" : "outline"
                }
                size="sm"
                className={`shrink-0 text-xs sm:text-sm ${
                  selectedCategory === category.id
                    ? "bg-green-600 hover:bg-green-700"
                    : ""
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                <Icon className="mr-1 h-3 w-3 sm:mr-1.5 sm:h-4 sm:w-4" />
                <span className="xs:inline hidden">{category.name}</span>
                <span className="xs:hidden">{category.name.split(" ")[0]}</span>
              </Button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="min-h-0 flex-1 overflow-y-auto p-3 pt-0">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <IconLoader2
              className="text-muted-foreground mb-3 h-8 w-8 animate-spin"
            />
            <p className="text-muted-foreground text-sm">
              Loading templates...
            </p>
          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center justify-center py-12
              text-center"
          >
            <IconAlertCircle className="mb-3 h-12 w-12 text-red-500" />
            <p className="font-medium text-red-600">Failed to load templates</p>
            <p className="text-muted-foreground mt-1 text-sm">{error}</p>
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={onRetry}
              >
                Retry
              </Button>
            )}
          </div>
        ) : (
          <div
            className="grid grid-cols-1 gap-2 xs:gap-2.5 sm:grid-cols-2 sm:gap-3 md:gap-4 lg:grid-cols-2 xl:grid-cols-3"
          >
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isSelected={selectedTemplate?.id === template.id}
                onSelect={onTemplateSelect}
                onPreview={onTemplatePreview}
              />
            ))}

            {filteredTemplates.length === 0 && (
              <div
                className="col-span-1 flex flex-col items-center justify-center
                  py-8 xs:py-10 sm:py-12 text-center sm:col-span-2 lg:col-span-2 xl:col-span-3"
              >
                <IconTemplate className="text-muted-foreground mb-3 h-12 w-12" />
                <p className="text-sm font-medium sm:text-base">
                  No templates found
                </p>
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Try adjusting your search or category
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
