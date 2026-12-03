import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Create account | Pritizen",
  description: "Create your Pritizen account.",
};

export default function RegisterPage() {
  return <AuthExperience mode="register" />;
}
