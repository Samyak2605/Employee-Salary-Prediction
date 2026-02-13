import "server-only";

export function checkEmailConfig() {
  const config = {
    ORDER_EMAIL_ENABLED: process.env.ORDER_EMAIL_ENABLED,
    ORDER_EMAIL_ENABLED_BOOL: process.env.ORDER_EMAIL_ENABLED === "true",
    SMTP_HOST: process.env.SMTP_HOST ? "✓ Set" : "✗ Missing",
    SMTP_PORT: process.env.SMTP_PORT || "Not set",
    SMTP_USER: process.env.SMTP_USER ? "✓ Set" : "✗ Missing",
    SMTP_PASS: process.env.SMTP_PASS ? "✓ Set (hidden)" : "✗ Missing",
    FARMLOKAL_CC_EMAILS: process.env.FARMLOKAL_CC_EMAILS || "Not set",
  };

  return config;
}

/**
 * Diagnostic function to check email configuration
 * Call this from a server action or API route to test email setup
 */
