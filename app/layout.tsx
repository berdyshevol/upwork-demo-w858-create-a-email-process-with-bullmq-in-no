import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FormFlow Mailer — BullMQ Email Routing Demo",
  description:
    "A form-submission to queued-email routing pipeline built on BullMQ: rule-based recipient lookup, retries with backoff, and a live queue monitor.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
