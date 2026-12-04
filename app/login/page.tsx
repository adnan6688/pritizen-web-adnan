import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Sign in | Pritizen",
  description: "Sign in to your Pritizen account.",
};

export default function LoginPage() {
  return <AuthExperience mode="login" />;
}
