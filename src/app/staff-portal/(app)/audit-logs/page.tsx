import { Metadata } from "next";
import { AuditLogsClient } from "./AuditLogsClient";

export const metadata: Metadata = {
  title: "Audit Logs | CALLBACX Admin",
  description: "View security audit logs and admin activity trails.",
};

export default function AuditLogsPage() {
  return <AuditLogsClient />;
}