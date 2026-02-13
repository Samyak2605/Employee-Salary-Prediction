import type { Customer } from "@/types/customer";
import type { FacebookTemplate } from "@/types/messages";
import { getCustomerFieldValue } from "./customer-fields";

/**
 * Variable mapping configuration
 */
export type VariableMapping = {
  variable: string; // e.g., "1", "2", "name"
  customerField: string; // e.g., "name", "email", "referredBy.name"
  fallback: string; // Fallback value if customer field is null/empty
};

/**
 * Resolve template variables with customer data
 * Returns the resolved text with all variables replaced
 */
export function resolveTemplateVariables(
  templateText: string,
  customer: Customer,
  mappings: VariableMapping[],
): string {
  let resolvedText = templateText;

  // Replace each variable based on mapping
  mappings.forEach((mapping) => {
    const variablePattern = new RegExp(`\\{\\{${mapping.variable}\\}\\}`, "g");

    // Get value from customer field
    let value = getCustomerFieldValue(customer, mapping.customerField);

    // Use fallback if value is null, undefined, or empty
    if (!value || value.trim() === "") {
      value = mapping.fallback;
    }

    // Replace all occurrences of this variable
    resolvedText = resolvedText.replace(variablePattern, value);
  });

  return resolvedText;
}

/**
 * Build WhatsApp template components with resolved variables
 */
export function buildTemplateComponents(
  template: FacebookTemplate,
  customer: Customer,
  mappings: VariableMapping[],
): any[] {
  const components: any[] = [];

  if (!template.components) {
    return components;
  }

  template.components.forEach((component) => {
    if (component.type === "BODY" && component.text) {
      const resolvedText = resolveTemplateVariables(
        component.text,
        customer,
        mappings,
      );

      // Extract parameters from resolved text
      // For WhatsApp API, we need to provide parameters separately
      // But since we've already resolved, we need to track original variables
      const parameters: any[] = [];

      mappings.forEach((mapping) => {
        const value =
          getCustomerFieldValue(customer, mapping.customerField) ||
          mapping.fallback;
        parameters.push({
          type: "text",
          text: value,
        });
      });

      if (parameters.length > 0) {
        components.push({
          type: "body",
          parameters,
        });
      }
    } else if (component.type === "HEADER" && component.text) {
      const resolvedText = resolveTemplateVariables(
        component.text,
        customer,
        mappings,
      );

      // Extract header parameters
      const headerParams: any[] = [];
      const headerMatches = component.text.match(/\{\{(\d+|\w+)\}\}/g);

      if (headerMatches) {
        headerMatches.forEach((match) => {
          const varName = match.replace(/\{\{|\}\}/g, "");
          const mapping = mappings.find((m) => m.variable === varName);

          if (mapping) {
            const value =
              getCustomerFieldValue(customer, mapping.customerField) ||
              mapping.fallback;
            headerParams.push({
              type: "text",
              text: value,
            });
          }
        });

        if (headerParams.length > 0) {
          components.push({
            type: "header",
            parameters: headerParams,
          });
        }
      }
    }
  });

  return components;
}

/**
 * Build WhatsApp template components with resolved variables
 * This version maintains the original variable order from the template
 */
export function buildTemplateComponentsOrdered(
  template: FacebookTemplate,
  customer: Customer,
  mappings: VariableMapping[],
  imageMediaId?: string,
): any[] {
  const components: any[] = [];
  const mappingMap = new Map(mappings.map((m) => [m.variable, m]));

  if (!template.components) {
    return components;
  }

  template.components.forEach((component) => {
    if (component.type === "BODY" && component.text) {
      // Extract variables in order they appear
      const variableMatches = component.text.match(/\{\{(\d+|\w+)\}\}/g);

      if (variableMatches && variableMatches.length > 0) {
        const parameters: any[] = [];

        variableMatches.forEach((match) => {
          const varName = match.replace(/\{\{|\}\}/g, "");
          const mapping = mappingMap.get(varName);

          if (mapping) {
            const value =
              getCustomerFieldValue(customer, mapping.customerField) ||
              mapping.fallback;
            parameters.push({
              type: "text",
              text: value,
            });
          }
        });

        if (parameters.length > 0) {
          components.push({
            type: "body",
            parameters,
          });
        }
      }
    } else if (component.type === "HEADER") {
      // Handle IMAGE header format
      if (component.format === "IMAGE" && imageMediaId) {
        // Add image header with media ID
        components.push({
          type: "header",
          parameters: [
            {
              type: "image",
              image: {
                id: imageMediaId,
              },
            },
          ],
        });
      } else if (component.text) {
        // Handle TEXT header with variables
        const variableMatches = component.text.match(/\{\{(\d+|\w+)\}\}/g);

        if (variableMatches && variableMatches.length > 0) {
          const parameters: any[] = [];

          variableMatches.forEach((match) => {
            const varName = match.replace(/\{\{|\}\}/g, "");
            const mapping = mappingMap.get(varName);

            if (mapping) {
              const value =
                getCustomerFieldValue(customer, mapping.customerField) ||
                mapping.fallback;
              parameters.push({
                type: "text",
                text: value,
              });
            }
          });

          if (parameters.length > 0) {
            components.push({
              type: "header",
              parameters,
            });
          }
        }
      }
    }
  });

  return components;
}
