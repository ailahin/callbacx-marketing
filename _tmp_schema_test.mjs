import { z } from "zod";

const generalEnquirySchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().optional().default(""),
  company: z.string().trim().optional().default(""),
  website: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")).default(""),
  subject: z.enum(["partnership", "press", "careers", "support", "billing", "feedback", "other"], {
    errorMap: () => ({ message: "Please select a subject" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  how_did_you_hear: z.enum(["search", "social", "referral", "advertisement", "event", "other"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  preferred_contact: z.enum(["email", "phone", "either"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  best_time: z.enum(["morning", "afternoon", "evening", "anytime"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  message: z.string().trim().min(1, "Message is required"),
  honeypot: z.string().optional().default(""),
});

function test(label, payload) {
  const parsed = generalEnquirySchema.safeParse(payload);
  console.log("=== " + label + " ===");
  console.log("payload:", JSON.stringify(payload));
  if (!parsed.success) {
    console.log("VALIDATION FAILED:", JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  } else {
    console.log("OK -> parsed:", JSON.stringify(parsed.data));
  }
  console.log("");
}

test("valid full submission", {
  fullName: "Jane Doe",
  email: "jane@example.com",
  phone: "",
  company: "",
  website: "",
  subject: "partnership",
  message: "Hello, I have a question.",
  honeypot: "",
});

test("website bare domain", {
  fullName: "Jane Doe",
  email: "jane@example.com",
  phone: "",
  company: "",
  website: "acme.com",
  subject: "partnership",
  message: "Hello, I have a question.",
  honeypot: "",
});

test("empty website", {
  fullName: "Jane Doe",
  email: "jane@example.com",
  phone: "",
  company: "",
  website: "",
  subject: "partnership",
  message: "Hello, I have a question.",
  honeypot: "",
});

test("empty subject", {
  fullName: "Jane Doe",
  email: "jane@example.com",
  phone: "",
  company: "",
  website: "",
  subject: "",
  message: "Hello, I have a question.",
  honeypot: "",
});
