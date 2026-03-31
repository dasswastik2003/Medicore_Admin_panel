"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import DashboardIcon    from "@mui/icons-material/Dashboard";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BusinessIcon     from "@mui/icons-material/Business";
import PeopleIcon       from "@mui/icons-material/People";
import HelpIcon         from "@mui/icons-material/Help";
import LogoutIcon       from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { authLogout } from "@/redux/slice/authSlice";
import styles from "@/styles/sidebar.module.css";

export default function DoctorLayout({ children }) {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router   = useRouter();
  const { user } = useSelector((state) => state.auth) || {};

  const handleLogout = async () => {
    await dispatch(authLogout());
    router.push("/auth/signin");
  };

  return (
    <div className={styles.dashboard}>

      {/* ── SIDEBAR ── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarInner}>

          {/* Logo */}
          <div className={styles.logoWrap}>
            <div className={styles.logoMark}>✚</div>
            <div className={styles.logoText}>Medi<span>Core</span></div>
          </div>

          {/* General */}
          <p className={styles.menuTitle}>General</p>
          <nav className={styles.nav}>

            <Link
              href="/doctor/adminDashboard"
              className={pathname === "/doctor/adminDashboard" ? styles.navLinkActive : styles.navLink}
            >
              <DashboardIcon sx={{ fontSize: 17 }} />
              Dashboard
            </Link>

            <Link
              href="/doctor/appointment/appointmentPage"
              className={pathname === "/doctor/appointment/appointmentPage" ? styles.navLinkActive : styles.navLink}
            >
              <CalendarTodayIcon sx={{ fontSize: 17 }} />
              Appointment
              <span className={styles.navBadge}>8</span>
            </Link>

            <Link
              href="/doctor/doctorDepartmentList"
              className={
                pathname === "/doctor/doctorDepartmentList" ||
                pathname.startsWith("/doctor/doctorDepartmentCreate")
                  ? styles.navLinkActive : styles.navLink
              }
            >
              <BusinessIcon sx={{ fontSize: 17 }} />
              Departments
            </Link>

            <Link
              href="/doctor/doctorList"
              className={
                pathname === "/doctor/doctorList" ||
                pathname.startsWith("/doctor/doctorEdit")
                  ? styles.navLinkActive : styles.navLink
              }
            >
              <PeopleIcon sx={{ fontSize: 17 }} />
              Doctor List
            </Link>

          </nav>

          {/* Settings */}
          <p className={styles.menuTitle}>Settings</p>
          <nav className={styles.nav}>

            <Link
              href="/doctor/adminProfile"
              className={pathname === "/doctor/adminProfile" ? styles.navLinkActive : styles.navLink}
            >
              <AccountCircleIcon sx={{ fontSize: 17 }} />
              Profile
            </Link>

            <a className={styles.navLink}>
              <HelpIcon sx={{ fontSize: 17 }} />
              Help &amp; Support
            </a>

            <div className={styles.divider} />

            <button className={styles.logoutBtn} onClick={handleLogout}>
              <LogoutIcon sx={{ fontSize: 17 }} />
              Logout
            </button>

          </nav>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className={styles.main}>
        {children}
      </main>

    </div>
  );
}
