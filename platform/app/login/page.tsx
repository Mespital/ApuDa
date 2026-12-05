"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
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
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [unverifiedLoginEmail, setUnverifiedLoginEmail] = useState<string | null>(null);
  const verificationHeading = useRef<HTMLHeadingElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const returnToForm = useRef(false);
  const [resending, setResending] = useState(false);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (pendingEmail) verificationHeading.current?.focus();
    else if (returnToForm.current) {
      returnToForm.current = false;
      emailInput.current?.focus();
    }
  }, [pendingEmail]);

  function resetForm(nextMode: "login" | "signup") {
    returnToForm.current = Boolean(pendingEmail);
    setMode(nextMode);
    setPassword("");
    setShowPassword(false);
    setMessage("");
    setPendingEmail(null);
    setUnverifiedLoginEmail(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || resending || pendingEmail) return;

    if (!configured) {
      setMessage("Supabase 환경변수 연결이 필요합니다.");
      return;
    }

    setLoading(true);
    setMessage("");
    setUnverifiedLoginEmail(null);
    try {
      const supabase = createClient();

      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`;
        const signupEmail = email.trim();
        const { data, error } = await supabase.auth.signUp({
          email: signupEmail,
          password,
          options: { emailRedirectTo: redirectTo }
        });

        if (error) {
          setMessage(error.message);
        } else if (data.session) {
          router.push("/onboarding");
          router.refresh();
        } else {
          setPassword("");
          setShowPassword(false);
          setPendingEmail(signupEmail);
        }
      } else {
        const loginEmail = email.trim();
        const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });

        if (error?.code === "email_not_confirmed") {
          setUnverifiedLoginEmail(loginEmail);
          setMessage("이메일 인증이 완료되지 않았어요. 받은편지함이나 스팸함에서 ApuDa 인증 메일을 확인해 주세요.");
        } else if (error?.code === "invalid_credentials") {
          setMessage("이메일 또는 비밀번호가 맞지 않아요. 다시 확인하거나 비밀번호를 재설정해 주세요.");
        } else if (error?.status === 429) {
          setMessage("시도가 너무 많아요. 잠시 기다린 뒤 다시 로그인해 주세요.");
        } else if (error) {
          setMessage("지금은 로그인할 수 없어요. 연결을 확인하고 잠시 후 다시 시도해 주세요.");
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
    const confirmationEmail = pendingEmail || unverifiedLoginEmail;
    if (!confirmationEmail || !configured || loading || resending) return;
    setResending(true);
    setMessage("");
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: confirmationEmail,
        options: { emailRedirectTo: redirectTo }
      });
      setMessage(
        error
          ? "인증 메일을 다시 요청하지 못했어요. 잠시 후 다시 시도해 주세요."
          : "인증 메일을 다시 요청했어요. 받은편지함과 스팸함을 확인해 주세요."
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0 12px" }}>
          <p className="eyebrow">APUDA ID</p>
          <a className="textLink" href="https://apuda.app/note/" style={{ marginTop: 0, color: "var(--navy)", textDecoration: "underline", textUnderlineOffset: 3 }}>
            로그인 없이 환자수첩 열기
          </a>
        </div>
        <h1 ref={verificationHeading} tabIndex={pendingEmail ? -1 : undefined}>
          {pendingEmail ? "이메일을 확인해 주세요." : mode === "login" ? "다시 만나서 반가워요." : "ApuDa를 시작해요."}
        </h1>
        {!pendingEmail && <p className="authLead">하나의 ApuDa ID로 내 건강기록과 가족 프로필을 관리합니다.</p>}

        {!configured && (
          <div className="notice">
            현재 환경에는 Supabase 연결정보가 없습니다. 배포 환경변수를 연결하면 인증이 활성화됩니다.
          </div>
        )}

        {pendingEmail ? (
          <div className="authForm" aria-busy={resending}>
            <p className="authLead">
              <strong style={{ overflowWrap: "anywhere" }}>{pendingEmail}</strong>의 받은편지함에서 ApuDa 인증 링크를 열어 주세요.
              메일이 보이지 않으면 스팸함도 확인해 주세요.
            </p>
            <button className="primaryButton wideButton" type="button" disabled={resending || loading}
              onClick={() => void resendConfirmation()}>
              {resending ? "다시 보내는 중..." : "인증 메일 다시 보내기"}
            </button>
            <button className="textButton" type="button" disabled={resending || loading}
              onClick={() => resetForm("signup")} style={{ minHeight: 44 }}>
              이메일 주소 수정하기
            </button>
          </div>
        ) : (
        <form onSubmit={submit} className="authForm" aria-busy={loading}>
          <label>
            이메일
            <input
              ref={emailInput}
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={loading || resending}
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (mode === "login") {
                  setUnverifiedLoginEmail(null);
                  setMessage("");
                }
              }}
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
              readOnly={loading || resending}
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
        )}

        <div role="status" aria-live="polite" aria-atomic="true">
          {(message || loading || resending) && (
            <p className="formMessage">{message || (resending ? "인증 메일을 보내고 있어요." : "확인하고 있어요.")}</p>
          )}
        </div>

        {mode === "login" && unverifiedLoginEmail && (
          <button className="textButton" type="button" disabled={resending || loading}
            style={{ minHeight: 44 }} onClick={() => void resendConfirmation()}>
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
          onClick={() => resetForm(mode === "login" ? "signup" : "login")}
        >
          {mode === "login"
            ? "처음이신가요? ApuDa ID 만들기"
            : pendingEmail ? "인증을 마쳤어요 · 로그인" : "이미 계정이 있나요? 로그인"}
        </button>
        <p className="authLead" style={{ marginTop: 16 }}>
          암환자 노트는 로그인 없이 쓸 수 있어요. 이 계정에 로그인해도 노트 기록이 자동으로 옮겨지지 않습니다.
        </p>
      </section>
    </main>
  );
}
