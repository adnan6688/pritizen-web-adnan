import type { Metadata } from "next";
import AuthExperience from "@/app/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Create account | Kit&Craft",
  description: "Create your Kit&Craft account.",
};

export default function RegisterPage() {
  return <AuthExperience mode="register" />;
}
