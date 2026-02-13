import type { FacebookTemplate, Template } from "@/types/messages";

/**
 * Map Facebook template category to our UI category
 */
export function mapCategoryToUICategory(fbCategory: string): string {
  const categoryMap: Record<string, string> = {
    MARKETING: "MARKETING",
    UTILITY: "UTILITY",
    AUTHENTICATION: "AUTHENTICATION",
  };
  return categoryMap[fbCategory] || "UTILITY";
}

/**
 * Extract variables from template components
 * Supports both numeric variables like {{1}}, {{2}} and named variables like {{name}}
 */
export function extractVariables(template: FacebookTemplate): string[] {
  const variables: string[] = [];
  
  if (template.components) {
    template.components.forEach((component) => {
      // Check BODY component
      if (component.type === "BODY" && component.text) {
        // Extract {{variable}} patterns - supports both {{1}}, {{2}} and {{name}}
        const matches = component.text.match(/\{\{(\d+|\w+)\}\}/g);
        if (matches) {
          matches.forEach((match) => {
            const varName = match.replace(/\{\{|\}\}/g, "");
            if (!variables.includes(varName)) {
              variables.push(varName);
            }
          });
        }
      }
      
      // Check HEADER component for text variables
      if (component.type === "HEADER" && component.text) {
        const matches = component.text.match(/\{\{(\d+|\w+)\}\}/g);
        if (matches) {
          matches.forEach((match) => {
            const varName = match.replace(/\{\{|\}\}/g, "");
            if (!variables.includes(varName)) {
              variables.push(varName);
            }
          });
        }
      }
    });
  }
  
  // Sort variables: numeric first (1, 2, 3...), then alphabetical
  return variables.sort((a, b) => {
    const aNum = parseInt(a, 10);
    const bNum = parseInt(b, 10);
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return aNum - bNum;
    }
    if (!isNaN(aNum)) return -1;
    if (!isNaN(bNum)) return 1;
    return a.localeCompare(b);
  });
}

/**
 * Build content string from template components and detect media types
 */
export function buildTemplateContent(template: FacebookTemplate): {
  content: string;
  hasImage: boolean;
  hasVideo: boolean;
  hasDocument: boolean;
  imageUrl?: string;
  hasButtons: boolean;
  buttons?: Array<{ type: string; text?: string; url?: string }>;
} {
  let content = "";
  let hasImage = false;
  let hasVideo = false;
  let hasDocument = false;
  let imageUrl: string | undefined;
  let hasButtons = false;
  let buttons: Array<{ type: string; text?: string; url?: string }> | undefined;
  
  if (template.components) {
    template.components.forEach((component) => {
      if (component.type === "HEADER") {
        if (component.format === "IMAGE") {
          hasImage = true;
          // Extract image URL from example.header_handle
          if (component.example?.header_handle && component.example.header_handle.length > 0) {
            imageUrl = component.example.header_handle[0];
          }
          content += "[Image]\n\n";
        } else if (component.format === "VIDEO") {
          hasVideo = true;
          content += "[Video]\n\n";
        } else if (component.format === "DOCUMENT") {
          hasDocument = true;
          content += "[Document]\n\n";
        } else if (component.text) {
          content += component.text + "\n\n";
        }
      } else if (component.type === "BODY" && component.text) {
        content += component.text + "\n";
      } else if (component.type === "FOOTER" && component.text) {
        content += "\n" + component.text;
      } else if (component.type === "BUTTONS" && component.buttons) {
        hasButtons = true;
        buttons = component.buttons;
        // Add button info to content for display
        component.buttons.forEach((btn) => {
          if (btn.type === "URL" && btn.text) {
            content += `\n[Button: ${btn.text}]`;
          }
        });
      }
    });
  }
  
  return {
    content: content.trim() || template.name,
    hasImage,
    hasVideo,
    hasDocument,
    imageUrl,
    hasButtons,
    buttons,
  };
}

/**
 * Transform Facebook template to UI template format
 */
export function transformFacebookTemplate(fbTemplate: FacebookTemplate): Template {
  const { content, hasImage, hasVideo, hasDocument, imageUrl, hasButtons, buttons } = buildTemplateContent(fbTemplate);
  
  // Log template details for debugging
  console.log(`Transforming template: ${fbTemplate.name}, Language: ${fbTemplate.language}, Status: ${fbTemplate.status}`);
  
  return {
    id: fbTemplate.id,
    name: fbTemplate.name,
    category: mapCategoryToUICategory(fbTemplate.category),
    content,
    variables: extractVariables(fbTemplate),
    whatsappTemplate: fbTemplate.name,
    languageCode: fbTemplate.language, // Use exact language code from template
    status: fbTemplate.status,
    hasImage,
    hasVideo,
    hasDocument,
    imageUrl,
    hasButtons,
    buttons,
  };
}

/**
 * Get category color classes
 */
export function getCategoryColor(categoryId: string): string {
  switch (categoryId) {
    case "MARKETING":
      return "bg-purple-100 text-purple-700 border-purple-200";
    case "UTILITY":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "AUTHENTICATION":
      return "bg-orange-100 text-orange-700 border-orange-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

