"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mismatch, setMismatch] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setMismatch(false);

    if (password.length < 8) {
      setMessage("비밀번호는 8자 이상으로 설정해 주세요.");
      return;
    }

    if (password !== confirmPassword) {
      setMismatch(true);
      setMessage("두 비밀번호가 일치하지 않아요. 다시 확인해 주세요.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage("재설정 링크가 만료되었거나 확인되지 않았어요. 새 재설정 메일을 요청해 주세요.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setMessage("비밀번호를 변경하지 못했어요. 이전과 다른 비밀번호인지 확인하고, 계속 실패하면 새 링크를 요청해 주세요.");
        return;
      }
      router.push("/my");
      router.refresh();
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
        <h1>새 비밀번호를 설정해요.</h1>
        <p className="authLead">
          새 비밀번호를 8자 이상으로 입력해 주세요. 변경하면 My ApuDa로 돌아갑니다.
        </p>

        <form className="authForm" onSubmit={submit} aria-busy={loading}>
          <label>
            새 비밀번호
            <input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              readOnly={loading}
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => { setPassword(event.target.value); if (mismatch) { setMismatch(false); setMessage(""); } }}
            />
          </label>
          <label>
            새 비밀번호 확인
            <input
              id="reset-confirm"
              type={showPassword ? "text" : "password"}
              readOnly={loading}
              aria-invalid={mismatch || undefined}
              aria-describedby="reset-status"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => { setConfirmPassword(event.target.value); if (mismatch) { setMismatch(false); setMessage(""); } }}
            />
          </label>
          <button className="textButton" type="button" aria-controls="reset-password reset-confirm"
            onClick={() => setShowPassword((previous) => !previous)}
            style={{ justifySelf: "end", minHeight: 44, marginTop: 0 }}>
            {showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
          </button>
          <button className="primaryButton wideButton" disabled={loading}>
            {loading ? "변경 중..." : "비밀번호 변경"}
          </button>
        </form>

        <div id="reset-status" role="status" aria-live="polite" aria-atomic="true">
          {message && <p className="formMessage">{message}</p>}
        </div>
        <Link className="textLink" href="/forgot-password">새 재설정 메일 요청하기</Link>
        <Link className="textLink" href="/login">로그인으로 돌아가기</Link>
      </section>
    </main>
  );
}
