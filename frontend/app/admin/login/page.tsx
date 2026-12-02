"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import Image from "next/image"

export default function AdminLoginPage() {
  const router = useRouter()
  const { adminLogin, isLoading, isAdmin } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [emailFocused, setEmailFocused] = useState(false)
  const [pwFocused, setPwFocused] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (isAdmin) {
      router.push("/admin")
    }
  }, [isAdmin, router])

  if (isAdmin) {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    try {
      await adminLogin(email, password)
    } catch (err: any) {
      setError(err.message || "Those credentials didn't work. Try again.")
    }
  }

  return (
    <>
      <style>{`
        /* ── Animations ── */
        @keyframes in-up {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .anim-up   { opacity: 0; animation: in-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.05s forwards; }
        .anim-up-2 { opacity: 0; animation: in-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.12s forwards; }
        .anim-up-3 { opacity: 0; animation: in-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.19s forwards; }

        /* ── Inputs ── */
        .mf-field {
          width: 100%;
          padding: 13px 16px;
          border-radius: 10px;
          font-size: 15px;
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
          background: #eff6ff; /* Light blue background */
          border: 1.5px solid transparent;
          color: #1a1a1a;
          box-sizing: border-box;
        }
        .mf-field::placeholder { color: #8e9db0; }
        .mf-field:focus {
          background: #fff;
          border-color: #c01818;
          box-shadow: 0 0 0 3.5px rgba(192,24,24,0.10);
        }
        .mf-field.pl { padding-left: 44px; }
        .mf-field.pr { padding-right: 44px; }

        /* ── Button ── */
        .mf-btn {
          width: 100%;
          padding: 15px;
          border-radius: 10px;
          background: linear-gradient(160deg, #e02020 0%, #c01818 100%);
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          letter-spacing: 0.015em;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: opacity 0.15s, transform 0.12s, box-shadow 0.15s;
          box-shadow: 0 4px 18px rgba(200,20,20,0.32);
          margin-top: 4px;
        }
        .mf-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 7px 24px rgba(200,20,20,0.40);
        }
        .mf-btn:active:not(:disabled) {
          transform: translateY(0px);
          box-shadow: 0 2px 10px rgba(200,20,20,0.22);
        }
        .mf-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        /* ══════════════════════════════════════
           LAYOUT — Mobile first
        ══════════════════════════════════════ */

        /* Root wrapper */
        .login-root {
          display: flex;
          flex-direction: column;
          min-height: 100svh;
          background: #ffffff;
        }

        /* ── Mobile hero banner (top strip) ── */
        .login-hero-strip {
          position: relative;
          width: 100%;
          height: 220px;
          overflow: hidden;
          flex-shrink: 0;
          display: block;
        }
        .login-hero-strip-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(160,12,12,0.30) 0%, rgba(160,12,12,0.72) 100%);
          z-index: 1;
        }
        .login-hero-strip-copy {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 0 24px 22px;
        }
        .login-hero-strip-copy .logo-wrap {
          width: 100px;
          height: 36px;
          position: relative;
          margin-bottom: 8px;
        }
        .login-hero-strip-copy h2 {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 26px;
          font-weight: 400;
          color: #fff;
          line-height: 1.2;
          margin: 0;
          letter-spacing: -0.01em;
        }

        /* ── Form panel ── */
        .login-form-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 32px 20px 40px;
          background: #ffffff;
        }
        .login-form-inner {
          width: 100%;
          max-width: 420px;
        }

        /* ── Left panel (hidden on mobile) ── */
        .login-left-panel {
          display: none;
        }

        /* ══════════════════════════════════════
           TABLET  ≥ 640px
        ══════════════════════════════════════ */
        @media (min-width: 640px) {
          .login-hero-strip { height: 280px; }
          .login-hero-strip-copy h2 { font-size: 30px; }
          .login-hero-strip-copy { padding: 0 32px 28px; }
          .login-form-panel { padding: 40px 32px 48px; justify-content: center; }
        }

        /* ══════════════════════════════════════
           DESKTOP  ≥ 1024px — side-by-side
        ══════════════════════════════════════ */
        @media (min-width: 1024px) {
          .login-root {
            flex-direction: row;
          }

          /* Hide the mobile top strip */
          .login-hero-strip {
            display: none;
          }

          /* Show left brand panel */
          .login-left-panel {
            display: flex;
            position: relative;
            flex-direction: column;
            justify-content: flex-end;
            overflow: hidden;
            width: 48%;
            flex-shrink: 0;
            background: #c01818;
            min-height: 100svh;
          }

          /* Form panel resets */
          .login-form-panel {
            justify-content: center;
            padding: 48px 40px;
            min-height: 100svh;
          }
        }

        /* ══════════════════════════════════════
           LARGE  ≥ 1280px — slightly wider left panel
        ══════════════════════════════════════ */
        @media (min-width: 1280px) {
          .login-left-panel { width: 52%; }
          .login-hero-strip-copy h2 { font-size: 36px; }
        }
      `}</style>

      <div className="login-root">

        {/* ── Mobile-only top hero strip ── */}
        <div className="login-hero-strip">
          <Image
            src="/fish_platter.jpg"
            alt=""
            fill
            className="object-cover object-center"
            priority
          />
          <div className="login-hero-strip-overlay" />
          <div className="login-hero-strip-copy">
            <div className="logo-wrap">
              <Image
                src="/logo.png"
                alt="M-Fish"
                fill
                className="object-contain"
                style={{ filter: "brightness(0) invert(1)" }}
                priority
              />
            </div>
            <h2>Fresh fish,<br />delivered fast.</h2>
          </div>
        </div>

        {/* ── Desktop left brand panel ── */}
        <div className="login-left-panel">
          {/* Background food photo */}
          <div style={{ position: "absolute", inset: 0 }}>
            <Image
              src="/fish_platter.jpg"
              alt=""
              fill
              className="object-cover"
              priority
              style={{ opacity: 0.75 }}
            />
          </div>

          {/* Noise overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
              zIndex: 1,
            }}
          />

          {/* Bottom gradient */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(160,12,12,0.90) 0%, rgba(192,24,24,0.10) 55%, transparent 100%)",
              zIndex: 2,
            }}
          />

          {/* Bottom copy */}
          <div style={{ position: "relative", zIndex: 3, padding: "0 44px 52px" }}>
            {/* Logo */}
            <div style={{ width: 120, height: 42, position: "relative", marginBottom: 20 }}>
              <Image
                src="/logo.png"
                alt="M-Fish"
                fill
                className="object-contain"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </div>

            <h2
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: 34,
                fontWeight: 400,
                color: "#fff",
                lineHeight: 1.16,
                margin: "0 0 12px",
                letterSpacing: "-0.015em",
              }}
            >
              Fresh fish,<br />delivered fast.
            </h2>

            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 13.5,
                color: "rgba(255,255,255,0.58)",
                lineHeight: 1.65,
                maxWidth: 310,
                margin: 0,
              }}
            >
              Manage every order, rider and product from one clean dashboard — built for the team behind the freshest catch in town.
            </p>
          </div>
        </div>

        {/* ── Right auth panel ── */}
        <div className="login-form-panel">
          <div className="login-form-inner">

            {/* Eyebrow */}
            <p
              className="anim-up"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#c01818",
                margin: "0 0 10px",
              }}
            >
              Admin portal
            </p>

            {/* Headline */}
            <h1
              className="anim-up-2"
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: "clamp(32px, 5vw, 42px)",
                fontWeight: 400,
                color: "#111",
                lineHeight: 1.05,
                letterSpacing: "-0.025em",
                margin: "0 0 8px",
              }}
            >
              Sign in
            </h1>

            <p
              className="anim-up-3"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 14,
                color: "#999",
                lineHeight: 1.5,
                margin: "0 0 32px",
              }}
            >
              Enter your credentials to access the dashboard.
            </p>

            {/* Error banner */}
            {error && (
              <div
                style={{
                  background: "#fff6f6",
                  border: "1px solid #fca5a5",
                  borderRadius: 10,
                  padding: "10px 13px",
                  marginBottom: 18,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 9,
                  animation: "in-up 0.28s ease-out",
                }}
              >
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" style={{ marginTop: 1.5, flexShrink: 0 }}>
                  <circle cx="10" cy="10" r="9" stroke="#ef4444" strokeWidth="1.5" />
                  <path d="M10 6v5M10 14h.01" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#b91c1c" }}>{error}</span>
              </div>
            )}

            {/* Form */}
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="anim-up-3"
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#555",
                    marginBottom: 7,
                  }}
                >
                  Email address
                </label>
                <div style={{ position: "relative" }}>
                  <svg
                    width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke={emailFocused ? "#c01818" : "#94a3b8"}
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                    style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", transition: "stroke 0.18s", pointerEvents: "none" }}
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    placeholder="admin@mfish.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    required
                    disabled={isLoading}
                    className="mf-field pl"
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  style={{
                    display: "block",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#555",
                    marginBottom: 7,
                  }}
                >
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <svg
                    width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke={pwFocused ? "#c01818" : "#94a3b8"}
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                    style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", transition: "stroke 0.18s", pointerEvents: "none" }}
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setPwFocused(true)}
                    onBlur={() => setPwFocused(false)}
                    required
                    disabled={isLoading}
                    className="mf-field pl pr"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    tabIndex={-1}
                    style={{
                      position: "absolute",
                      right: 13,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#94a3b8",
                      display: "flex",
                      padding: 3,
                      lineHeight: 1,
                    }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="mf-btn">
                {isLoading ? (
                  <><Loader2 size={15} className="animate-spin" /> Signing in…</>
                ) : (
                  "Sign in to Dashboard"
                )}
              </button>
            </form>

          </div>
        </div>

      </div>
    </>
  )
}
