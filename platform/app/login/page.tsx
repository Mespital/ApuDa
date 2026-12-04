"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupPending, setSignupPending] = useState(false);
  const [resending, setResending] = useState(false);
  const configured = isSupabaseConfigured();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || resending) return;

    if (!configured) {
      setMessage("Supabase 환경변수 연결이 필요합니다.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();

      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo }
        });

        if (error) {
          setMessage(error.message);
        } else if (data.session) {
          router.push("/onboarding");
          router.refresh();
        } else {
          setSignupPending(true);
          setMessage("가입 요청이 완료되었습니다. 이메일 인증 링크를 확인해 주세요.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          setMessage(error.message);
        } else {
          router.push("/my");
          router.refresh();
        }
      }
    } catch {
      setMessage("연결을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  async function resendConfirmation() {
    if (!email || !configured || loading || resending) return;
    setResending(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: redirectTo }
      });
      setMessage(
        error
          ? error.message
          : "인증 메일을 다시 보냈습니다. 스팸함도 함께 확인해 주세요."
      );
    } catch {
      setMessage("인증 메일을 다시 보내지 못했어요. 연결을 확인해 주세요.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="authShell">
      <section className="authCard">
        <p className="eyebrow">APUDA ID</p>
        <h1>{mode === "login" ? "다시 만나서 반가워요." : "ApuDa를 시작해요."}</h1>
        <p className="authLead">하나의 ApuDa ID로 내 건강기록과 가족 프로필을 관리합니다.</p>

        {!configured && (
          <div className="notice">
            현재 환경에는 Supabase 연결정보가 없습니다. 배포 환경변수를 연결하면 인증이 활성화됩니다.
          </div>
        )}

        <form onSubmit={submit} className="authForm" aria-busy={loading}>
          <label>
            이메일
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>

          <label>
            비밀번호
            <input
              id="account-password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="8자 이상"
            />
          </label>

          <button
            className="textButton"
            type="button"
            aria-controls="account-password"
            onClick={() => setShowPassword((shown) => !shown)}
            style={{ justifySelf: "end", minHeight: 44, marginTop: 0 }}
          >
            {showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
          </button>
          <button className="primaryButton wideButton" disabled={loading || resending}>
            {loading ? "처리 중..." : mode === "login" ? "로그인" : "가입하기"}
          </button>
        </form>

        <div role="status" aria-live="polite" aria-atomic="true">
          {(message || loading || resending) && (
            <p className="formMessage">{message || (resending ? "인증 메일을 보내고 있어요." : "확인하고 있어요.")}</p>
          )}
        </div>

        {mode === "signup" && signupPending && (
          <button
            className="textButton"
            type="button"
            disabled={resending || loading}
            onClick={() => void resendConfirmation()}
          >
            {resending ? "다시 보내는 중..." : "인증 메일 다시 보내기"}
          </button>
        )}

        {mode === "login" && (
          <a className="textLink" href="/forgot-password">비밀번호를 잊으셨나요?</a>
        )}

        <button
          className="textButton"
          type="button"
          disabled={loading || resending}
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setPassword("");
            setShowPassword(false);
            setMessage("");
            setSignupPending(false);
          }}
        >
          {mode === "login"
            ? "처음이신가요? ApuDa ID 만들기"
            : "이미 계정이 있나요? 로그인"}
        </button>
        <p className="authLead" style={{ marginTop: 16 }}>
          암환자 노트는 로그인 없이 쓸 수 있어요. 이 계정에 로그인해도 노트 기록이 자동으로 옮겨지지 않습니다.
        </p>
        <a className="textLink" href="https://apuda.app/note/">로그인 없이 암환자 노트 열기</a>
      </section>
    </main>
  );
}
