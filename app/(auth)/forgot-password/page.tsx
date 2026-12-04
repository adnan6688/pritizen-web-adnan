import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Forgot password | Pritizen",
  description: "Recover access to your Pritizen account.",
};

export default function ForgotPasswordPage() {
  return <AuthExperience mode="forgot" />;
}
