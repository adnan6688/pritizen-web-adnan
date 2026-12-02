import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Sign in | Kit&Craft",
  description: "Sign in to your Kit&Craft account.",
};

export default function LoginPage() {
  return <AuthExperience mode="login" />;
}
