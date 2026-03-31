"use client";

import { deleteDoctor, getDoctors, searchData, getDoctorDepartments } from "@/redux/slice/doctorSlice";
import { getAppointments, getAcceptedAppointments } from "@/redux/slice/appoinmentSlice";
import {
  Button, Table, TableHead, TableRow, TableCell,
  TableBody, TextField, Autocomplete, Typography,
  IconButton, Avatar, Box, InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Link from "next/link";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Swal from "sweetalert2";
import { loginSuccess } from "@/redux/slice/authSlice";
import styles from "@/styles/AdminDashboard.module.css";
import sk from "@/styles/Skeleton.module.css";
import { toast } from "sonner";

/* ─────────────────────────────────────────────────────────────
   DEPARTMENT COLOUR PALETTE — cycles through 5 warm tones
──────────────────────────────────────────────────────────── */
const DEPT_COLORS = [
  { bg: "#FDF0E6", border: "#E8C9A8", icon: "#C8763A", text: "#7C3A14", dot: "#C8763A" }, // burnt orange
  { bg: "#E8F2EC", border: "rgba(74,124,89,0.3)", icon: "#4A7C59", text: "#2D5E3A", dot: "#4A7C59" }, // forest green
  { bg: "#EEF3FB", border: "rgba(59,110,165,0.25)", icon: "#3B6EA5", text: "#1E3F6B", dot: "#3B6EA5" }, // blue
  { bg: "#FDF5E6", border: "#E8C9A8", icon: "#B07D2A", text: "#7A4F0A", dot: "#B07D2A" }, // amber
  { bg: "#FEF2F2", border: "rgba(184,92,92,0.25)", icon: "#B85C5C", text: "#7F1D1D", dot: "#B85C5C" }, // rose
];

const DEPT_ICONS = ["🏥", "🧠", "🦷", "🫀", "👁️", "🦴", "👶", "🩺", "💊", "🔬"];

/* ─────────────────────────────────────────────────────────────
   SKELETON COMPONENTS
──────────────────────────────────────────────────────────── */
const StatCardsSkeleton = () => (
  <>
    {[1, 2, 3].map((i) => (
      <div key={i} className={sk.kpiCard}>
        <span className={`${sk.bone} ${sk.block} ${sk.w32} ${sk.h32} ${sk.rounded} ${sk.mb12}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w50p} ${sk.h10} ${sk.mb8}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w40p} ${sk.h28} ${sk.mb8}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w60p} ${sk.h10} ${sk.pill}`} />
      </div>
    ))}
  </>
);

const TableRowsSkeleton = ({ rows = 5, cols = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <TableRow key={i} className={sk.tableRow}>
        {Array.from({ length: cols }).map((_, j) => (
          <TableCell key={j}>
            <span
              className={`${sk.bone} ${sk.block} ${sk.h12}`}
              style={{
                width: j === 0 ? "70%" : j === cols - 1 ? 64 : "50%",
                borderRadius: j === 1 || j === 2 ? 20 : 6,
              }}
            />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

const DeptCardsSkeleton = () => (
  <>
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className={styles.deptCard} style={{ background: "#fff" }}>
        <span className={`${sk.bone} ${sk.block}`} style={{ width: 40, height: 40, borderRadius: 12, marginBottom: 10 }} />
        <span className={`${sk.bone} ${sk.block} ${sk.w70p} ${sk.h14} ${sk.mb6}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w50p} ${sk.h10}`} />
      </div>
    ))}
  </>
);

const ProfileSkeleton = () => (
  <div className={styles.profileCard}>
    <div className={styles.profileTop}>
      <span className={`${sk.bone} ${sk.w80} ${sk.h80} ${sk.circle}`} />
      <div style={{ flex: 1 }}>
        <span className={`${sk.bone} ${sk.block} ${sk.w60p} ${sk.h18} ${sk.mb8}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w40p} ${sk.h10} ${sk.mb6}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w50p} ${sk.h10} ${sk.pill}`} />
      </div>
    </div>
    <div className={styles.profileFields}>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className={styles.profileField}>
          <span className={`${sk.bone} ${sk.block} ${sk.w40p} ${sk.h10} ${sk.mb6}`} />
          <span className={`${sk.bone} ${sk.block} ${sk.w70p} ${sk.h12}`} />
        </div>
      ))}
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   HELPERS
──────────────────────────────────────────────────────────── */
const formatDate = (isoStr) => {
  if (!isoStr) return "—";
  try {
    return new Date(isoStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  } catch { return isoStr; }
};

const normalizeStatus = (status = "") => status.toLowerCase();
const AVATAR_COLORS = ["#C8763A", "#4A7C59", "#3B6EA5", "#B07D2A", "#7C6248", "#A0522D"];
const getAvatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials = (name = "") => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

/* ─────────────────────────────────────────────────────────────
   COMPONENT
──────────────────────────────────────────────────────────── */
export default function AdminDashboard() {

  /* ── Redux ── */
  const { doctors, search, departments, loading: doctorLoading } = useSelector((state) => state.doctor) || {};
  const { user } = useSelector((state) => state.auth) || {};
  const {
    appointments,
    acceptedAppointments,
    loading: apptLoading,
  } = useSelector((state) => state.appointment) || {};

  const dispatch = useDispatch();

  /* ── fetch all on mount ── */
  useEffect(() => {
    dispatch(getDoctors()).unwrap();
    dispatch(getDoctorDepartments());
    dispatch(getAppointments());
    dispatch(getAcceptedAppointments());
  }, [dispatch]);

  /* ── persist user ── */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) dispatch(loginSuccess(JSON.parse(storedUser)));
  }, []);

  const editClick = () => {
    toast.error("First go to the Doctor List page & then update the doctor")
  }
  /* ── derived counts ── */
  const totalDoctors = doctors?.length || 0;
  const totalAppointments = (appointments?.length || 0) + (acceptedAppointments?.length || 0);
  const totalAccepted = acceptedAppointments?.length || 0;
  const totalPending = appointments?.filter((a) => normalizeStatus(a.status) === "pending").length || 0;

  /* ── first 5 previews ── */
  const filteredList = (doctors || [])
    .filter((d) => d.department.name.toLowerCase().includes((search || "").toLowerCase()))
    .slice(0, 5);

  const previewAppointments = (appointments || []).slice(0, 5);
  const previewDepartments = (departments || []).slice(0, 5);
  const totalDepts = departments?.length || 0;

  /* ── delete handler ── */
  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This doctor will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete this doctor!",
      background: "#FAF7F2",
      color: "#2E1F13",
    }).then((result) => {
      if (result.isConfirmed) dispatch(deleteDoctor(id));
    });
  };

  /* ── status chip ── */
  const StatusChip = ({ status }) => {
    const s = normalizeStatus(status);
    const map = {
      pending: { bg: "rgba(176,125,42,0.12)", color: "#B07D2A", border: "#E8C9A8", label: "⏳ Pending" },
      confirmed: { bg: "rgba(74,124,89,0.12)", color: "#2D5E3A", border: "rgba(74,124,89,0.3)", label: "✅ Accepted" },
      accepted: { bg: "rgba(74,124,89,0.12)", color: "#2D5E3A", border: "rgba(74,124,89,0.3)", label: "✅ Accepted" },
      cancelled: { bg: "rgba(184,92,92,0.12)", color: "#B85C5C", border: "rgba(184,92,92,0.25)", label: "❌ Rejected" },
      rejected: { bg: "rgba(184,92,92,0.12)", color: "#B85C5C", border: "rgba(184,92,92,0.25)", label: "❌ Rejected" },
    };
    const chip = map[s] || map.pending;
    return (
      <span style={{
        background: chip.bg, color: chip.color,
        border: `1px solid ${chip.border}`,
        borderRadius: 20, padding: "3px 10px",
        fontSize: 10, fontWeight: 700,
        fontFamily: "'DM Sans', sans-serif",
        display: "inline-block",
      }}>
        {chip.label}
      </span>
    );
  };

  /* ─────────── RENDER ─────────── */
  return (
    <div className={styles.wrapper}>

      {/* ── TOPBAR ── */}
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <Typography variant="h4" className={styles.topbarTitle}>
            Hello, Admin 👋
          </Typography>
          <p className={styles.topbarSub}>
            Welcome to the Hospital Management Dashboard.
          </p>
        </div>
        <div className={styles.topbarRight}>
          <span className={styles.liveDot} />
          <span className={styles.livePill}>● Live System</span>
        </div>
      </header>

      <div className={styles.inner}>

        {/* ════ STAT CARDS ════ */}
        <section className={styles.stats}>
          {doctorLoading || apptLoading ? (
            <StatCardsSkeleton />
          ) : (
            <>
              <div className={`${styles.statCard} ${styles.blue}`}>
                <div className={`${styles.statTopBar} ${styles.blue}`} />
                <div className={`${styles.statIcon} ${styles.blue}`}>📅</div>
                <p className={styles.statLabel}>Total Appointments</p>
                <h2 className={styles.statValue}>{totalAppointments}</h2>
                <span className={`${styles.statTag} ${styles.blue}`}>
                  {totalPending} pending · {totalAccepted} accepted
                </span>
              </div>

              <div className={`${styles.statCard} ${styles.orange}`}>
                <div className={`${styles.statTopBar} ${styles.orange}`} />
                <div className={`${styles.statIcon} ${styles.orange}`}>👨‍⚕️</div>
                <p className={styles.statLabel}>Total Doctors</p>
                <h2 className={styles.statValue}>{totalDoctors}</h2>
                <span className={`${styles.statTag} ${styles.orange}`}>↑ 16.4% Last Month</span>
              </div>

              <div className={`${styles.statCard} ${styles.green}`}>
                <div className={`${styles.statTopBar} ${styles.green}`} />
                <div className={`${styles.statIcon} ${styles.green}`}>✅</div>
                <p className={styles.statLabel}>Accepted Appointments</p>
                <h2 className={styles.statValue}>{totalAccepted}</h2>
                <span className={`${styles.statTag} ${styles.green}`}>
                  {totalPending} still pending
                </span>
              </div>
            </>
          )}
        </section>

        {/* ════ DEPARTMENTS SECTION ════ */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Departments</h3>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {!doctorLoading && (
                <span style={{
                  fontSize: 11, fontWeight: 600, color: "var(--text3)",
                  fontFamily: "'DM Sans', sans-serif",
                }}>
                  {totalDepts} total
                </span>
              )}
              {/* <Link href="/doctor/doctorDepartmentList" style={{ textDecoration: "none" }}>
                <span className={styles.seeAll}>See All →</span>
              </Link> */}
            </div>
          </div>

          <div className={styles.deptGrid}>
            {doctorLoading ? (
              <DeptCardsSkeleton />
            ) : previewDepartments.length > 0 ? (
              previewDepartments.map((dept, idx) => {
                const palette = DEPT_COLORS[idx % DEPT_COLORS.length];
                const icon = DEPT_ICONS[idx % DEPT_ICONS.length];
                return (
                  <div
                    key={dept._id}
                    className={styles.deptCard}
                    style={{
                      background: palette.bg,
                      border: `1px solid ${palette.border}`,
                    }}
                  >
                    {/* icon */}
                    <div
                      className={styles.deptCardIcon}
                      style={{ background: "rgba(255,255,255,0.65)", color: palette.icon }}
                    >
                      {icon}
                    </div>

                    {/* name */}
                    <div
                      className={styles.deptCardName}
                      style={{ color: palette.text }}
                    >
                      {dept.name}
                    </div>

                    {/* description */}
                    {dept.description && (
                      <div className={styles.deptCardDesc}>
                        {dept.description.length > 50
                          ? dept.description.slice(0, 50) + "..."
                          : dept.description}
                      </div>
                    )}

                    {/* active dot */}
                    <div className={styles.deptCardBadge}>
                      <span
                        className={styles.deptCardDot}
                        style={{ background: palette.dot }}
                      />
                      <span style={{ color: palette.icon, fontSize: 9.5, fontWeight: 700 }}>
                        Available
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={styles.emptyDept}>No departments found</div>
            )}
          </div>

          {!doctorLoading && totalDepts > 5 && (
            <div className={styles.seeMoreBar}>
              Showing 5 of {totalDepts} departments.{" "}
              <Link
                href="/doctor/doctorDepartmentList"
                style={{ color: "#A0522D", fontWeight: 600, textDecoration: "none" }}
              >
                View all →
              </Link>
            </div>
          )}
        </section>

        {/* ════ TWO COLUMN: Doctor List + Appointments ════ */}
        <div className={styles.twoCol} style={{ alignItems: "stretch" }}>

          {/* ── DOCTOR LIST (max 5) ── */}
          <section className={styles.section}>
            <div className={styles.sectionHeaderRow}>
              <h3 className={styles.sectionTitle}>Doctor List</h3>

              <div className={styles.headerSearch}>
                <SearchIcon sx={{ fontSize: 14, color: "#B0967A", flexShrink: 0 }} />
                <input
                  placeholder="Search by department..."
                  onChange={(e) => dispatch(searchData(e.target.value))}
                />
              </div>

              {/* <Link href="/doctor/doctorList" style={{ textDecoration: "none", flexShrink: 0 }}>
                <span className={styles.seeAll}>See All →</span>
              </Link> */}
            </div>

            <Table sx={{ tableLayout: "fixed", width: "100%" }}>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.compactHeadCell} sx={{ width: "36%" }}>Name</TableCell>
                  <TableCell className={styles.compactHeadCell} sx={{ width: "16%" }}>Fees</TableCell>
                  <TableCell className={styles.compactHeadCell} sx={{ width: "28%" }}>Department</TableCell>
                  <TableCell className={styles.compactHeadCell} sx={{ width: "20%" }}>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {doctorLoading ? (
                  <>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i} className={sk.tableRow}>
                        {/* Name */}
                        <TableCell className={styles.compactCellName}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <span className={`${sk.bone} ${sk.circle}`} style={{ width: 24, height: 24 }} />
                            <span
                              className={`${sk.bone} ${sk.block}`}
                              style={{ width: "70%", height: 12, borderRadius: 6 }}
                            />
                          </Box>
                        </TableCell>

                        {/* Fees */}
                        <TableCell className={styles.compactCell}>
                          <span
                            className={`${sk.bone} ${sk.block}`}
                            style={{ width: 40, height: 12, borderRadius: 6 }}
                          />
                        </TableCell>

                        {/* Department */}
                        <TableCell className={styles.compactCell}>
                          <span
                            className={`${sk.bone} ${sk.block}`}
                            style={{ width: "60%", height: 16, borderRadius: 20 }}
                          />
                        </TableCell>

                        {/* Actions */}
                        <TableCell className={styles.compactCell}>
                          <Box display="flex" gap={1}>
                            <span
                              className={`${sk.bone}`}
                              style={{ width: 28, height: 28, borderRadius: 6 }}
                            />
                            <span
                              className={`${sk.bone}`}
                              style={{ width: 28, height: 28, borderRadius: 6 }}
                            />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                ) : filteredList.length > 0 ? (
                  filteredList.map((doctor, idx) => (
                    <TableRow
                      key={doctor._id}
                      className={idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd}
                    >
                      <TableCell
                        className={styles.compactCellName}
                        sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                        <Box display="flex" alignItems="center" gap={1} sx={{ overflow: "hidden" }}>
                          <Avatar sx={{
                            width: 24, height: 24, fontSize: 9, fontWeight: 700,
                            bgcolor: getAvatarColor(doctor.name), flexShrink: 0
                          }}>
                            {getInitials(doctor.name)}
                          </Avatar>
                          <span style={{
                            overflow: "hidden", textOverflow: "ellipsis",
                            whiteSpace: "nowrap", fontSize: 12, fontWeight: 600, color: "var(--espresso)"
                          }}>
                            {doctor.name}
                          </span>
                        </Box>
                      </TableCell>

                      <TableCell className={styles.compactCell}>
                        <span className={styles.feesText}>₹{doctor.fees}</span>
                      </TableCell>

                      <TableCell
                        className={styles.compactCell}
                        sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                        <span
                          className={styles.deptBadge}
                          style={{
                            maxWidth: "100%", overflow: "hidden",
                            textOverflow: "ellipsis", display: "inline-block", whiteSpace: "nowrap"
                          }}
                        >
                          {doctor.department.name}
                        </span>
                      </TableCell>

                      <TableCell className={styles.compactCell} sx={{ whiteSpace: "nowrap" }}>
                        <div className={styles.compactActions}>
                          {/* <Link href={`/doctor/doctorEdit/${doctor._id}`}> */}
                          <IconButton size="small" className={styles.compactEditBtn} onClick={editClick}>
                            <EditIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          {/* </Link> */}
                          <Button
                            className={styles.compactDeleteBtn}
                            onClick={() => handleDelete(doctor._id)}
                          >
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className={styles.emptyCell}>
                      No doctors found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {!doctorLoading && totalDoctors > 5 && (
              <div className={styles.seeMoreBar}>
                Showing 5 of {totalDoctors} doctors.{" "}
                <Link href="/doctor/doctorList"
                  style={{ color: "#A0522D", fontWeight: 600, textDecoration: "none" }}>
                  View all →
                </Link>
              </div>
            )}
          </section>

          {/* ── APPOINTMENT LIST (max 5) ── */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Appointments</h3>
              {/* <Link href="/doctor/appointment" style={{ textDecoration: "none" }}>
                <span className={styles.seeAll}>See All →</span>
              </Link> */}
            </div>

            <Table>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.tableHeadCell}>Doctor</TableCell>
                  <TableCell className={styles.tableHeadCell}>Date</TableCell>
                  <TableCell className={styles.tableHeadCell}>Time</TableCell>
                  <TableCell className={styles.tableHeadCell}>Status</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {apptLoading ? (
                  <TableRowsSkeleton rows={5} cols={4} />
                ) : previewAppointments.length > 0 ? (
                  previewAppointments.map((appt, idx) => (
                    <TableRow
                      key={appt._id}
                      className={idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd}
                    >
                      <TableCell className={styles.tableCellName}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{
                            width: 26, height: 26, fontSize: 10, fontWeight: 700,
                            bgcolor: getAvatarColor(appt.name || "")
                          }}>
                            {getInitials(appt.name || "")}
                          </Avatar>
                          {appt.name || "—"}
                        </Box>
                      </TableCell>
                      <TableCell className={styles.tableCell}>{formatDate(appt.date)}</TableCell>
                      <TableCell className={styles.tableCell}>{appt.time || "—"}</TableCell>
                      <TableCell className={styles.tableCell}>
                        <StatusChip status={appt.status} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className={styles.emptyCell}>
                      No appointments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {!apptLoading && totalAppointments > 5 && (
              <div className={styles.seeMoreBar}>
                Showing 5 of {totalAppointments} appointments.{" "}
                <Link href="/doctor/appointment"
                  style={{ color: "#A0522D", fontWeight: 600, textDecoration: "none" }}>
                  View all →
                </Link>
              </div>
            )}
          </section>

        </div>

        {/* ════ ADMIN PROFILE ════ */}
        <section className={styles.profileSection}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Admin Profile</h3>
            <Link href="/doctor/adminProfile" style={{ textDecoration: "none" }}>
              <span className={styles.seeAll}>Edit Profile →</span>
            </Link>
          </div>

          {!user ? (
            <ProfileSkeleton />
          ) : (
            <div className={styles.profileCard}>
              <div className={styles.profileTop}>
                <Avatar
                  className={styles.profileAvatar}
                  sx={{
                    width: 72, height: 72, fontSize: 24, fontWeight: 700,
                    background: "linear-gradient(135deg,#C8763A,#A0522D)",
                    border: "3px solid #E0D5C5",
                  }}
                >
                  {getInitials(user?.name || user?.email || "AD")}
                </Avatar>
                <div className={styles.profileMeta}>
                  <div className={styles.profileName}>{user?.name || "Admin"}</div>
                  <div className={styles.profileRole}>{user?.role || "Super Admin"}</div>
                  <span className={styles.profileBadge}>✦ MediCore Hospital</span>
                </div>
              </div>

              <div className={styles.profileFields}>
                <div className={styles.profileField}>
                  <div className={styles.profileFieldLabel}>Email</div>
                  <div className={styles.profileFieldValue}>{user?.email || "—"}</div>
                </div>
                <div className={styles.profileField}>
                  <div className={styles.profileFieldLabel}>Phone</div>
                  <div className={styles.profileFieldValue}>+91 8335007135</div>
                </div>
                <div className={styles.profileField}>
                  <div className={styles.profileFieldLabel}>Role</div>
                  <div className={styles.profileFieldValue}>{user?.role || "Super Admin"}</div>
                </div>
                <div className={styles.profileField}>
                  <div className={styles.profileFieldLabel}>Last Login</div>
                  <div className={styles.profileFieldValue}>
                    {user?.lastLogin ? formatDate(user.lastLogin) : "Today"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
