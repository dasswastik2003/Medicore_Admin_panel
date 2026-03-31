"use client";

import { useSelector } from "react-redux";
import { Avatar, Button, Typography } from "@mui/material";
import styles from "@/styles/AdminProfilePage.module.css";

/* ── helpers ── */
const AVATAR_COLORS = ["#C8763A","#4A7C59","#3B6EA5","#B07D2A","#7C6248","#A0522D"];
const getAvatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials    = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

const formatDate = (isoStr) => {
  if (!isoStr) return "—";
  try {
    return new Date(isoStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  } catch { return isoStr; }
};

export default function AdminProfilePage() {

  /* ── selectors ── */
  const { user }                         = useSelector((state) => state.auth) || {};
  const { doctors, departments }         = useSelector((state) => state.doctor) || {};
  const { appointments, acceptedAppointments } = useSelector((state) => state.appointment) || {};

  /* ── derived ── */
  const displayName   = user?.name  || "Admin";
  const displayEmail  = user?.email || "—";
  const displayPhone  = user?.phone || user?.mobile || "—";
  const displayRole   = user?.role  || "Super Admin";
  const displayHosp   = user?.hospital || "MediCore Central Hospital";
  const lastLogin     = user?.lastLogin ? formatDate(user.lastLogin) : "Today";

  const totalDoctors      = doctors?.length || 0;
  const totalAppointments = (appointments?.length || 0) + (acceptedAppointments?.length || 0);
  const totalDepts        = departments?.length || 0;

  return (
    <div className={styles.wrapper}>

      {/* ── TOPBAR ── */}
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <Typography className={styles.topbarTitle}>Admin Profile</Typography>
          <p className={styles.topbarSub}>
            Manage your account details and preferences
          </p>
        </div>
        <div className={styles.topbarBadge}>
          <span className={styles.topbarBadgeDot} />
          {displayRole}
        </div>
      </header>

      <div className={styles.inner}>

        {/* ── HERO CARD ── */}
        <div className={styles.heroCard}>
          <div className={styles.heroBanner} />

          <div className={styles.heroBody}>
            <div className={styles.heroAvatarWrap}>
              <Avatar
                className={styles.heroAvatar}
                sx={{
                  bgcolor: getAvatarColor(displayName),
                  background: `linear-gradient(135deg, #C8763A, #A0522D)`,
                }}
              >
                {getInitials(displayName)}
              </Avatar>
            </div>

            <div className={styles.heroInfo}>
              <div className={styles.heroName}>{displayName}</div>
              <div className={styles.heroRole}>{displayRole}</div>
              <span className={styles.heroBadge}>✦ {displayHosp} · Since 2022</span>
            </div>

            <Button className={styles.editBtn}>
              ✎ Edit Profile
            </Button>
          </div>
        </div>

        {/* ── STATS STRIP ── */}
        <div className={styles.statsStrip}>
          <div className={`${styles.statCard} ${styles.orange}`}>
            <span className={styles.statIcon}>📅</span>
            <div className={styles.statLabel}>Total Appointments</div>
            <div className={styles.statValue}>{totalAppointments}</div>
          </div>
          <div className={`${styles.statCard} ${styles.green}`}>
            <span className={styles.statIcon}>👨‍⚕️</span>
            <div className={styles.statLabel}>Doctors Managed</div>
            <div className={styles.statValue}>{totalDoctors}</div>
          </div>
          <div className={`${styles.statCard} ${styles.blue}`}>
            <span className={styles.statIcon}>🏢</span>
            <div className={styles.statLabel}>Departments</div>
            <div className={styles.statValue}>{totalDepts}</div>
          </div>
        </div>

        {/* ── TWO COL ── */}
        <div className={styles.twoCol}>

          {/* ── Personal Information ── */}
          <div className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.cardHeadIcon} style={{ background: "#FDF0E6" }}>👤</div>
              <h3 className={styles.cardHeadTitle}>Personal Information</h3>
            </div>
            <div className={styles.cardBody}>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Full Name</div>
                <div className={styles.fieldValue}>{displayName}</div>
              </div>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Email Address</div>
                <div className={styles.fieldValue}>{displayEmail}</div>
              </div>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Phone Number</div>
                <div className={styles.fieldValue}>+91 8335007135</div>
              </div>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Role</div>
                <div className={styles.fieldValue}>{displayRole}</div>
              </div>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Hospital</div>
                <div className={styles.fieldValue}>{displayHosp}</div>
              </div>

              <div className={styles.field}>
                <div className={styles.fieldLabel}>Account Status</div>
                <div className={styles.fieldValue}>
                  <span className={styles.badgeActive}>✅ Active</span>
                </div>
              </div>

            </div>
          </div>

          {/* ── Security & Access ── */}
          <div className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.cardHeadIcon} style={{ background: "#E8F2EC" }}>🔐</div>
              <h3 className={styles.cardHeadTitle}>Security &amp; Access</h3>
            </div>
            <div className={styles.cardBody}>

              <div className={styles.securityRow}>
                <div>
                  <div className={styles.securityLabel}>Password</div>
                  <div className={styles.securitySub}>Last changed 30 days ago</div>
                </div>
                <button className={styles.securityBtn}>Change</button>
              </div>

              <div className={styles.securityRow}>
                <div>
                  <div className={styles.securityLabel}>Two-Factor Auth</div>
                  <div className={styles.securitySub}>Not enabled</div>
                </div>
                <button className={styles.securityBtn}>Enable</button>
              </div>

              <div className={styles.securityRow}>
                <div>
                  <div className={styles.securityLabel}>Last Login</div>
                  <div className={styles.securitySub}>{lastLogin} · Chrome, Windows</div>
                </div>
              </div>

              <div className={styles.securityRow}>
                <div>
                  <div className={styles.securityLabel}>Active Session</div>
                  <div className={styles.securitySub}>Active since login</div>
                </div>
                <button className={styles.securityBtnRed}>Logout</button>
              </div>

              {/* <div className={styles.securityRow}>
                <div>
                  <div className={styles.securityLabel}>Login History</div>
                  <div className={styles.securitySub}>View all recent sessions</div>
                </div>
                <button className={styles.securityBtn}>View</button>
              </div> */}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
