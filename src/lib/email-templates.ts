/**
 * Email Templates for Enquiry Communication
 * Each template has variables that get replaced: {{name}}, {{company}}, {{enquiry_id}}, etc.
 */

export interface EmailTemplate {
  key: string;
  name: string;
  description: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
  variables: string[];
}

export const EMAIL_TEMPLATES: Record<string, EmailTemplate> = {
  welcome: {
    key: "welcome",
    name: "Welcome / Initial Response",
    description: "First response acknowledging receipt of enquiry",
    subject: "Thank you for contacting Callbacx — We've received your enquiry",
    bodyText: `Hi {{name}},

Thank you for reaching out to Callbacx! We've received your enquiry ({{enquiry_id}}) and our team will review it shortly.

{{#if company}}
We see you're from {{company}} — we'll tailor our response accordingly.
{{/if}}

What happens next:
1. Our team reviews your enquiry within 24 hours
2. We'll assign a dedicated contact person
3. You'll receive a personalized response by {{response_date}}

If you have any urgent questions, feel free to reply to this email.

Best regards,
The Callbacx Team
callbacx.com`,
    bodyHtml: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Thank you for contacting Callbacx</h1>
  </div>
  <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="font-size: 16px;">Hi <strong>{{name}}</strong>,</p>
    <p>We've received your enquiry (<code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{enquiry_id}}</code>) and our team will review it shortly.</p>
    {{#if company}}
    <p>We see you're from <strong>{{company}}</strong> — we'll tailor our response accordingly.</p>
    {{/if}}
    <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
      <p style="margin: 0 0 12px 0; font-weight: 600;">What happens next:</p>
      <ol style="margin: 0; padding-left: 20px;">
        <li style="margin-bottom: 8px;">Our team reviews your enquiry within 24 hours</li>
        <li style="margin-bottom: 8px;">We'll assign a dedicated contact person</li>
        <li>You'll receive a personalized response by <strong>{{response_date}}</strong></li>
      </ol>
    </div>
    <p>If you have any urgent questions, feel free to reply to this email.</p>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">
    <p style="margin: 0; color: #6b7280; font-size: 14px;">Best regards,<br><strong>The Callbacx Team</strong><br><a href="https://callbacx.com" style="color: #3b82f6;">callbacx.com</a></p>
  </div>
</body>
</html>
`,
    variables: ["name", "company", "enquiry_id", "response_date"],
  },

  followup: {
    key: "followup",
    name: "Follow-up (No Response)",
    description: "Follow up when enquirer hasn't replied to initial contact",
    subject: "Following up on your enquiry {{enquiry_id}}",
    bodyText: `Hi {{name}},

I wanted to follow up on your enquiry ({{enquiry_id}}) from {{enquiry_date}}. We haven't heard back and wanted to make sure you received our previous message.

{{#if company}}
We're still excited about the possibility of working with {{company}}.
{{/if}}

Is there anything else you'd like to share, or any questions we can answer? Just reply to this email — we're here to help.

Best regards,
{{sender_name}}
Callbacx Team`,
    bodyHtml: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f8fafc; padding: 30px; border-radius: 12px; border: 1px solid #e2e8f0;">
    <p style="font-size: 16px;">Hi <strong>{{name}}</strong>,</p>
    <p>I wanted to follow up on your enquiry (<code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{enquiry_id}}</code>) from {{enquiry_date}}. We haven't heard back and wanted to make sure you received our previous message.</p>
    {{#if company}}
    <p>We're still excited about the possibility of working with <strong>{{company}}</strong>.</p>
    {{/if}}
    <p>Is there anything else you'd like to share, or any questions we can answer? Just reply to this email — we're here to help.</p>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">
    <p style="margin: 0; color: #6b7280; font-size: 14px;">Best regards,<br><strong>{{sender_name}}</strong><br>Callbacx Team</p>
  </div>
</body>
</html>
`,
    variables: ["name", "company", "enquiry_id", "enquiry_date", "sender_name"],
  },

  proposal: {
    key: "proposal",
    name: "Proposal / Quote",
    description: "Send a proposal or quote for a campaign",
    subject: "Proposal for {{company}} — Campaign: {{campaign_name}}",
    bodyText: `Hi {{name}},

Thank you for your interest in working with Callbacx. As discussed, here's our proposal for your {{campaign_type}} campaign.

Campaign Details:
- Campaign: {{campaign_name}}
- Budget: {{budget}}
- Timeline: {{timeline}}
- Deliverables: {{deliverables}}

{{#if notes}}
Additional Notes: {{notes}}
{{/if}}

Please review and let us know if you'd like any adjustments. Once approved, we'll send the agreement to get started.

Best regards,
{{sender_name}}
Callbacx Team`,
    bodyHtml: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #065f46 0%, #10b981 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Campaign Proposal</h1>
    <p style="color: #d1fae5; margin: 8px 0 0 0;">{{campaign_name}}</p>
  </div>
  <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="font-size: 16px;">Hi <strong>{{name}}</strong>,</p>
    <p>Thank you for your interest in working with Callbacx. As discussed, here's our proposal for your <strong>{{campaign_type}}</strong> campaign.</p>
    <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Campaign:</td><td style="padding: 8px 0;">{{campaign_name}}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Budget:</td><td style="padding: 8px 0;">{{budget}}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Timeline:</td><td style="padding: 8px 0;">{{timeline}}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Deliverables:</td><td style="padding: 8px 0;">{{deliverables}}</td></tr>
      </table>
    </div>
    {{#if notes}}
    <div style="background: #fef3c7; padding: 16px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
      <p style="margin: 0; font-weight: 600;">Additional Notes:</p>
      <p style="margin: 8px 0 0 0;">{{notes}}</p>
    </div>
    {{/if}}
    <p>Please review and let us know if you'd like any adjustments. Once approved, we'll send the agreement to get started.</p>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">
    <p style="margin: 0; color: #6b7280; font-size: 14px;">Best regards,<br><strong>{{sender_name}}</strong><br>Callbacx Team</p>
  </div>
</body>
</html>
`,
    variables: ["name", "company", "campaign_name", "campaign_type", "budget", "timeline", "deliverables", "notes", "sender_name"],
  },

  rejection: {
    key: "rejection",
    name: "Polite Rejection / Not a Fit",
    description: "Politely decline an enquiry that's not a good fit",
    subject: "Update on your enquiry {{enquiry_id}}",
    bodyText: `Hi {{name}},

Thank you for your interest in Callbacx and for taking the time to reach out.

After careful review of your enquiry ({{enquiry_id}}), we've determined that we're not the best fit for your current needs at this time. {{#if reason}}Specifically, {{reason}}.{{/if}}

We appreciate you considering us and wish you the best with your project. If your needs change in the future, please don't hesitate to reach out again.

Best regards,
{{sender_name}}
Callbacx Team`,
    bodyHtml: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f8fafc; padding: 30px; border-radius: 12px; border: 1px solid #e2e8f0;">
    <p style="font-size: 16px;">Hi <strong>{{name}}</strong>,</p>
    <p>Thank you for your interest in Callbacx and for taking the time to reach out.</p>
    <p>After careful review of your enquiry (<code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{enquiry_id}}</code>), we've determined that we're not the best fit for your current needs at this time. {{#if reason}}Specifically, <strong>{{reason}}</strong>.{{/if}}</p>
    <p>We appreciate you considering us and wish you the best with your project. If your needs change in the future, please don't hesitate to reach out again.</p>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">
    <p style="margin: 0; color: #6b7280; font-size: 14px;">Best regards,<br><strong>{{sender_name}}</strong><br>Callbacx Team</p>
  </div>
</body>
</html>
`,
    variables: ["name", "enquiry_id", "reason", "sender_name"],
  },

  custom: {
    key: "custom",
    name: "Custom Email",
    description: "Write a completely custom email",
    subject: "",
    bodyText: "",
    bodyHtml: "",
    variables: [],
  },
};

export function getTemplate(key: string): EmailTemplate | undefined {
  return EMAIL_TEMPLATES[key];
}

export function getAllTemplates(): EmailTemplate[] {
  return Object.values(EMAIL_TEMPLATES).filter(t => t.key !== "custom");
}

export function renderTemplate(template: EmailTemplate, variables: Record<string, string>): { subject: string; bodyText: string; bodyHtml: string } {
  let subject = template.subject;
  let bodyText = template.bodyText;
  let bodyHtml = template.bodyHtml;

  // Replace {{variable}} patterns
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
    subject = subject.replace(regex, value);
    bodyText = bodyText.replace(regex, value);
    bodyHtml = bodyHtml.replace(regex, value);
  }

  // Handle {{#if variable}}...{{/if}} conditionals (simple implementation)
  const ifRegex = /\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g;
  bodyText = bodyText.replace(ifRegex, (match, varName, content) => variables[varName] ? content : "");
  bodyHtml = bodyHtml.replace(ifRegex, (match, varName, content) => variables[varName] ? content : "");

  return { subject, bodyText, bodyHtml };
}