import { notFound, redirect } from "next/navigation";

import FAQReviewAdminDashboard from "./FAQReviewAdminDashboard";
import styles from "./FAQReviewAdminDashboard.module.css";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FAQReviewAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) redirect("/login?next=%2Freview%2Ffaq%2Fadmin");

  const { data: administrator, error } = await supabase
    .from("faq_review_admins")
    .select("is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !administrator?.is_active) notFound();

  return (
    <main className={styles.adminPage}>
      <FAQReviewAdminDashboard />
    </main>
  );
}
