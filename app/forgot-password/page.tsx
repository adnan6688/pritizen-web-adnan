import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Forgot password | Kit&Craft",
  description: "Recover access to your Kit&Craft account.",
};

export default function ForgotPasswordPage() {
  return <AuthExperience mode="forgot" />;
}
