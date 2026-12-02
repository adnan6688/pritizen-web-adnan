import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Reset password | Kit&Craft",
  description: "Choose a new password for your Kit&Craft account.",
};

export default function ResetPasswordPage() {
  return <AuthExperience mode="reset" />;
}
