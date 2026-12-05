import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";

export const metadata: Metadata = {
  title: "Your Account — NDL",
  description: "Sign in to the National Dooramp League.",
};

export default function AccountPage() {
  return (
    <section className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="font-heading font-black text-4xl sm:text-5xl uppercase tracking-widest text-ndl-text border-l-4 border-ndl-accent pl-4">
        Your Account
      </h1>
      <div className="mt-8">
        <AccountPanel />
      </div>
    </section>
  );
}
