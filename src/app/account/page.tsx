import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";
import { PageHeader } from "@/components/ndl/PageHeader";

export const metadata: Metadata = {
  title: "Your Account — NDL",
  description: "Sign in to the National Dooramp League.",
};

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Your account" />
      <div className="shell py-10 sm:py-14">
        <div className="max-w-2xl">
          <AccountPanel />
        </div>
      </div>
    </>
  );
}
