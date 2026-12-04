"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    if (!isSupabaseConfigured()) {
      setMessage("지금은 재설정 메일을 보낼 수 없어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      setMessage(error
        ? "재설정 메일 요청을 완료하지 못했어요. 잠시 후 다시 시도해 주세요."
        : "가입된 주소라면 재설정 메일이 도착해요. 받은편지함과 스팸함을 확인해 주세요.");
    } catch {
      setMessage("인터넷 연결을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authShell">
      <section className="authCard">
        <p className="eyebrow">APUDA ID</p>
        <h1>비밀번호를 다시 설정해요.</h1>
        <p className="authLead">
          가입한 이메일을 입력해 주세요. 메일이 오지 않으면 주소가 맞는지와 스팸함을 확인해 주세요.
        </p>

        <form className="authForm" onSubmit={submit} aria-busy={loading}>
          <label>
            이메일
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={loading}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>
          <button className="primaryButton wideButton" disabled={loading}>
            {loading ? "보내는 중..." : "재설정 메일 보내기"}
          </button>
        </form>

        <div role="status" aria-live="polite" aria-atomic="true">
          {message && <p className="formMessage">{message}</p>}
        </div>
        <Link className="textLink" href="/login">로그인으로 돌아가기</Link>
      </section>
    </main>
  );
}
