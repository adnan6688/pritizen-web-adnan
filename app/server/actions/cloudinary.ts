"use server";

import { cookies } from "next/headers";
import { deleteImages } from "@/app/server/lib/cloudinary/delete";
import {
  authSessionCookieName,
  getUserRole,
  verifyAuthSessionCookie,
} from "@/app/server/services/authService/session";
import { isAdminRole } from "@/app/utils/authRole";

export async function deleteCategoryCloudinaryImages(publicIds: string[]): Promise<boolean> {
  if (!Array.isArray(publicIds) || publicIds.length > 10) {
    throw new Error("Invalid category image deletion request.");
  }

  const uniquePublicIds = [...new Set(publicIds)];
  if (uniquePublicIds.some((publicId) =>
    typeof publicId !== "string"
    || !publicId.startsWith("pritizen/")
    || publicId.length > 255,
  )) {
    throw new Error("Invalid category image identifier.");
  }

  const sessionCookie = (await cookies()).get(authSessionCookieName)?.value;
  if (!sessionCookie) {
    throw new Error("Sign in with an admin account to manage category images.");
  }

  const session = await verifyAuthSessionCookie(sessionCookie);
  const role = await getUserRole(session.uid);
  if (!isAdminRole(role)) {
    throw new Error("Only admins can manage category images.");
  }

  return deleteImages(uniquePublicIds.map((publicId) => ({
    publicId,
    url: "",
  })));
}
