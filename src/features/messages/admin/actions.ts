"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { purgeExpiredIpHashes } from "../service";
import { deleteMessage, isMessageStatus, markMessageRead, setMessageStatus } from "./service";

/** Les messages ne sont jamais publics : aucun cache public à invalider. */

export async function markMessageReadAction(id: string): Promise<void> {
  await requireAdmin();
  await markMessageRead(id);
}

export async function setMessageStatusAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  const status = form.get("status");
  if (!isMessageStatus(status)) throw new Error("Statut invalide.");
  await setMessageStatus(id, status);
  await purgeExpiredIpHashes().catch(() => undefined);
  redirect(
    status === "ARCHIVED"
      ? "/admin/messages?archive=1"
      : `/admin/messages/${id}?statut=${status.toLowerCase()}`,
  );
}

export async function deleteMessageAction(id: string, form: FormData): Promise<void> {
  await requireAdmin();
  if (form.get("confirm") !== "on") redirect(`/admin/messages/${id}?suppression=confirmer`);
  await deleteMessage(id);
  redirect("/admin/messages?supprime=1");
}
