"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconInfoCircle } from "@tabler/icons-react";
import type { Template } from "@/types/messages";
import {
  getCustomerFieldKeys,
  getCustomerFieldLabel,
} from "../utils/customer-fields";
import type { VariableMapping } from "../utils/variable-resolver";

interface TemplateVariableMapperProps {
  template: Template | null;
  mappings: VariableMapping[];
  onMappingsChange: (mappings: VariableMapping[]) => void;
}

export function TemplateVariableMapper({
  template,
  mappings,
  onMappingsChange,
}: TemplateVariableMapperProps) {
  const customerFields = getCustomerFieldKeys();
  const prevTemplateIdRef = useRef<string | undefined>(undefined);
  const prevVariablesRef = useRef<string>("");

  // Memoize variables string for stable comparison
  const variablesString = useMemo(() => 
    template?.variables.join(",") || "", 
    [template?.variables]
  );

  // Initialize mappings when template changes - only when template ID or variables actually change
  useEffect(() => {
    if (!template) {
      if (mappings.length > 0) {
        onMappingsChange([]);
      }
      prevTemplateIdRef.current = undefined;
      prevVariablesRef.current = "";
      return;
    }

    // Only update if template ID or variables actually changed
    if (
      prevTemplateIdRef.current === template.id &&
      prevVariablesRef.current === variablesString
    ) {
      return;
    }

    prevTemplateIdRef.current = template.id;
    prevVariablesRef.current = variablesString;

    // Get current variable names from template
    const currentVariableNames = new Set(template.variables);
    const currentMappingNames = new Set(mappings.map((m) => m.variable));

    // Check if we need to initialize or update mappings
    const needsUpdate =
      template.variables.length === 0 ||
      template.variables.length !== mappings.length ||
      !template.variables.every((v) => currentMappingNames.has(v)) ||
      !mappings.every((m) => currentVariableNames.has(m.variable));

    if (needsUpdate && template.variables.length > 0) {
      const initialMappings: VariableMapping[] = template.variables.map(
        (variable) => {
          // Try to find existing mapping for this variable
          const existing = mappings.find((m) => m.variable === variable);
          if (existing) return existing;

          // Default mapping: try to match common patterns
          let defaultField = "name";
          if (variable.toLowerCase().includes("email")) {
            defaultField = "email";
          } else if (
            variable.toLowerCase().includes("mobile") ||
            variable.toLowerCase().includes("phone")
          ) {
            defaultField = "mobile";
          } else if (variable.toLowerCase().includes("order")) {
            defaultField = "totalOrders";
          }

          return {
            variable,
            customerField: defaultField,
            fallback: "N/A",
          };
        }
      );
      onMappingsChange(initialMappings);
    } else if (template.variables.length === 0 && mappings.length > 0) {
      onMappingsChange([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template?.id, variablesString]);

  if (!template || template.variables.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            Template Variable Mapping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <IconInfoCircle className="h-4 w-4" />
            <p>This template has no variables to map.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const updateMapping = (
    variable: string,
    updates: Partial<VariableMapping>
  ) => {
    const newMappings = mappings.map((m) =>
      m.variable === variable ? { ...m, ...updates } : m
    );
    onMappingsChange(newMappings);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">
          Template Variable Mapping
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Map each template variable to a customer field. Set fallback values
          for missing data.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {template.variables.map((variable) => {
          const mapping = mappings.find((m) => m.variable === variable);
          if (!mapping) return null;

          return (
            <div
              key={variable}
              className="space-y-2 p-3 border rounded-lg bg-muted/30"
            >
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs font-mono">
                  {`{{${variable}}}`}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Map to customer field:
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`field-${variable}`} className="text-xs">
                    Customer Field
                  </Label>
                  <Select
                    value={mapping.customerField}
                    onValueChange={(value) =>
                      updateMapping(variable, { customerField: value })
                    }
                  >
                    <SelectTrigger id={`field-${variable}`} className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {customerFields.map((field) => (
                        <SelectItem key={field} value={field}>
                          {getCustomerFieldLabel(field)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`fallback-${variable}`} className="text-xs">
                    Fallback Value
                  </Label>
                  <Input
                    id={`fallback-${variable}`}
                    value={mapping.fallback}
                    onChange={(e) =>
                      updateMapping(variable, { fallback: e.target.value })
                    }
                    placeholder="e.g., Customer, N/A"
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground">
                If customer{" "}
                <span className="font-medium">
                  {getCustomerFieldLabel(mapping.customerField)}
                </span>{" "}
                is missing or empty, use:{" "}
                <span className="font-medium">"{mapping.fallback}"</span>
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

