"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { authLogin } from "@/redux/slice/authSlice";
import styles from "@/styles/login.module.css";

export default function LoginPage() {
  const dispatch = useDispatch();
  const router   = useRouter();
  const { loading, user } = useSelector((state) => state.auth) || {};

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  /* redirect if already logged in */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (user || token) router.replace("/doctor/adminDashboard");
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(authLogin({ email, password }));
    if (authLogin.fulfilled.match(result) && result.payload?.status) {
      const role = result.payload?.data?.role;
      if (role === "admin") router.replace("/doctor/adminDashboard");
    }
  };

  return (
    <div className={styles.root}>

      {/* ── left panel: branding ── */}
      <div className={styles.left}>
        <div className={styles.leftInner}>
          <div className={styles.logo}>
            <span className={styles.logoCross}>✚</span>
            <span className={styles.logoWord}>MediCore</span>
          </div>
          <h1 className={styles.headline}>
            Modern Healthcare<br />
            <span>Administration</span>
          </h1>
          <p className={styles.tagline}>
            Manage doctors, appointments and departments — all in one elegant dashboard.
          </p>

          {/* decorative stats */}
          <div className={styles.statRow}>
            <div className={styles.stat}>
              <div className={styles.statNum}>148+</div>
              <div className={styles.statLbl}>Doctors</div>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <div className={styles.statNum}>2.4k</div>
              <div className={styles.statLbl}>Patients</div>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <div className={styles.statNum}>24</div>
              <div className={styles.statLbl}>Departments</div>
            </div>
          </div>

          {/* decorative circles */}
          <div className={styles.circle1} />
          <div className={styles.circle2} />
          <div className={styles.circle3} />
        </div>
      </div>

      {/* ── right panel: form ── */}
      <div className={styles.right}>
        <div className={styles.formCard}>

          {/* form header */}
          <div className={styles.formHeader}>
            <div className={styles.formIcon}>🔐</div>
            <h2 className={styles.formTitle}>Admin Sign In</h2>
            <p className={styles.formSub}>Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>

            {/* email */}
            <div className={styles.fieldWrap}>
              <label className={styles.label}>Email Address</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>✉</span>
                <input
                  className={styles.input}
                  type="email"
                  placeholder="admin@medicore.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* password */}
            <div className={styles.fieldWrap}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>🔑</span>
                <input
                  className={styles.input}
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPass((v) => !v)}
                  tabIndex={-1}
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* forgot */}
            <div className={styles.forgotRow}>
              <a href="#" className={styles.forgot}>Forgot password?</a>
            </div>

            {/* submit */}
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? (
                <span className={styles.spinner} />
              ) : (
                <>Sign In to Dashboard →</>
              )}
            </button>

          </form>

          {/* footer */}
          <div className={styles.formFooter}>
            <span className={styles.formFooterDot} />
            Admin access only · MediCore Hospital System
          </div>

        </div>
      </div>

    </div>
  );
}
