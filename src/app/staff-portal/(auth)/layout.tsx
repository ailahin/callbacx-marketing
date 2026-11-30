import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff Portal | CALLBACX MARKETING",
  description: "Sign in to the CALLBACX MARKETING staff portal.",
};

export default function AuthRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen flex items-center justify-center bg-background">{children}</div>;
}
