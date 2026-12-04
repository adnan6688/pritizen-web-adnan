import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Reset password | Pritizen",
  description: "Choose a new password for your Pritizen account.",
};

export default function ResetPasswordPage() {
  return <AuthExperience mode="reset" />;
}
