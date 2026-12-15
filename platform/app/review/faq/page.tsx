import { notFound, redirect } from "next/navigation";
import FAQReviewWorkbench from "./FAQReviewWorkbench";
import styles from "./FAQReviewWorkbench.module.css";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FAQReviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) redirect("/login?next=%2Freview%2Ffaq");

  const { data: reviewer, error: reviewerError } = await supabase
    .from("faq_clinician_reviewers")
    .select("display_name,specialty,credential_label,is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (reviewerError || !reviewer?.is_active) notFound();

  const { data: assignments, error: assignmentError } = await supabase
    .from("faq_clinician_assignments")
    .select("cancer_slug,assignment_role")
    .eq("reviewer_user_id", user.id)
    .eq("active", true)
    .order("cancer_slug", { ascending: true });

  if (assignmentError) {
    return (
      <main className={styles.reviewPage}>
        <section className={styles.reviewNotice}>
          <h1>전문의 감수 워크벤치</h1>
          <p role="alert">감수 배정 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
        </section>
      </main>
    );
  }

  if (!assignments?.length) {
    return (
      <main className={styles.reviewPage}>
        <section className={styles.reviewNotice}>
          <p className="reviewEyebrow">APUDA · CLINICAL CONTENT REVIEW</p>
          <h1>전문의 감수 워크벤치</h1>
          <p>{reviewer.display_name}님, 현재 활성화된 암종별 감수 배정이 없습니다.</p>
          <p className={styles.reviewMuted}>감수 책임자가 계정과 전문 분야를 확인한 뒤 배정하면 이 화면에서 검토를 시작할 수 있습니다.</p>
        </section>
      </main>
    );
  }

  return (
    <FAQReviewWorkbench
      reviewer={{
        displayName: reviewer.display_name,
        specialty: reviewer.specialty,
        credentialLabel: reviewer.credential_label
      }}
      assignments={assignments}
    />
  );
}
