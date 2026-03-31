"use client";

import React, { useEffect, useState } from "react";
import {
  Avatar, Box, Button, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Typography, CircularProgress,
  Autocomplete, TextField, InputAdornment,
} from "@mui/material";
import CheckIcon        from "@mui/icons-material/Check";
import CloseIcon        from "@mui/icons-material/Close";
import SearchIcon       from "@mui/icons-material/Search";
import ChevronLeftIcon  from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import {
  cancelAppointment, confirmAppointment,
  getAppointments, getAcceptedAppointments,
} from "@/redux/slice/appoinmentSlice";
import styles from "@/styles/AppointmentPage.module.css";
import sk     from "@/styles/Skeleton.module.css";

const PAGE_SIZE = 5;

/* ── helpers ── */
const AVATAR_COLORS = ["#C8763A","#4A7C59","#3B6EA5","#B07D2A","#7C6248","#A0522D","#5C7A6E","#8B5E3C"];
const getAvatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials    = (name = "") => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
const formatDate     = (isoStr) => {
  if (!isoStr) return "—";
  try { return new Date(isoStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
  catch { return isoStr; }
};
const normalizeStatus = (status = "") => status.toLowerCase();

/* ─── Skeleton: KPI ── */
const KpiSkeleton = () => (
  <>
    {[1,2,3,4].map((i) => (
      <div key={i} className={sk.kpiCard}>
        <span className={`${sk.bone} ${sk.block} ${sk.w32} ${sk.h32} ${sk.rounded} ${sk.mb12}`} style={{ borderRadius: 10 }} />
        <span className={`${sk.bone} ${sk.block} ${sk.w60p} ${sk.h10} ${sk.mb8}`} />
        <span className={`${sk.bone} ${sk.block} ${sk.w40p} ${sk.h28}`} />
      </div>
    ))}
  </>
);

/* ─── Skeleton: table rows ── */
const ApptTableSkeleton = ({ rows = PAGE_SIZE, showActions = true }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <TableRow key={i} className={sk.tableRow}>
        <TableCell><span className={`${sk.bone} ${sk.block} ${sk.h10}`} style={{ width: 28 }} /></TableCell>
        <TableCell><div className={`${sk.flex} ${sk.gap8}`}><span className={`${sk.bone} ${sk.w32} ${sk.h32} ${sk.circle}`} /><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 110 }} /></div></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 80 }} /></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 70 }} /></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.h22} ${sk.pill}`} style={{ width: 80 }} /></TableCell>
        {showActions && (
          <TableCell><div className={`${sk.flex} ${sk.gap6}`}><span className={`${sk.bone} ${sk.h32}`} style={{ width: 72, borderRadius: 8 }} /><span className={`${sk.bone} ${sk.h32}`} style={{ width: 72, borderRadius: 8 }} /></div></TableCell>
        )}
      </TableRow>
    ))}
  </>
);

/* ─── Skeleton: pagination ── */
const PaginationSkeleton = () => (
  <div className={styles.pagination}>
    <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 90, borderRadius: 9 }} />
    <div className={styles.pageNumbers}>
      {[1,2,3].map(i => <span key={i} className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 36, borderRadius: 9 }} />)}
    </div>
    <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 90, borderRadius: 9 }} />
  </div>
);

export default function AppointmentPage() {
  const dispatch = useDispatch();
  const { appointments, acceptedAppointments, loading, acceptedLoading, actionLoading } =
    useSelector((state) => state.appointment);

  const [filter,       setFilter]       = useState("pending");
  const [searchValue,  setSearchValue]  = useState(null);
  const [inputValue,   setInputValue]   = useState("");
  const [currentPage,  setCurrentPage]  = useState(1);

  useEffect(() => {
    dispatch(getAppointments());
    dispatch(getAcceptedAppointments());
  }, [dispatch]);

  /* reset page on tab/search change */
  useEffect(() => { setCurrentPage(1); }, [filter, searchValue, inputValue]);

  const currentList = filter === "confirmed" ? acceptedAppointments : appointments;
  const isLoading   = filter === "confirmed" ? acceptedLoading : loading;

  const doctorOptions = Array.from(
    new Map(currentList.filter((a) => a.name).map((a) => [a.name, { label: a.name, name: a.name }])).values()
  );

  /* filter by search */
  const filtered = currentList.filter((appt) => {
    const searchName = searchValue?.name || inputValue.trim();
    return !searchName || appt.name?.toLowerCase().includes(searchName.toLowerCase());
  });

  /* pagination */
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage   = Math.min(currentPage, totalPages);
  const startIdx   = (safePage - 1) * PAGE_SIZE;
  const paginated  = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const goTo = (p) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));
  const getPageNumbers = () => {
    const pages = [], range = 2;
    for (let i = Math.max(1, safePage - range); i <= Math.min(totalPages, safePage + range); i++) pages.push(i);
    return pages;
  };

  /* kpi counts */
  const total    = (appointments?.length || 0) + (acceptedAppointments?.length || 0);
  const pending  = appointments?.length || 0;
  const accepted = acceptedAppointments?.length || 0;
  const rejected = appointments?.filter((a) => normalizeStatus(a.status) === "cancelled" || normalizeStatus(a.status) === "rejected").length || 0;

  /* handlers */
  const handleAccept = (appt) => {
    const doctorName = appt.name || "Unknown Doctor";
    const date = formatDate(appt.date); const time = appt.time || "—";
    Swal.fire({
      html: `<div style="font-family:'DM Sans',sans-serif;text-align:center;padding:8px 0"><div style="width:60px;height:60px;border-radius:50%;background:#E8F2EC;border:2px solid rgba(74,124,89,0.3);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:26px">✅</div><h2 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#2E1F13;margin:0 0 6px">Accept Appointment?</h2><p style="font-size:13px;color:#7C6248;margin:0 0 16px">You are about to confirm this appointment</p><div style="background:#F0EAE0;border:1px solid #E0D5C5;border-radius:10px;padding:12px 16px"><p style="font-size:14px;font-weight:700;color:#2E1F13;margin:0 0 4px">${doctorName}</p><p style="font-size:12px;color:#B0967A;margin:4px 0 0">${date} at ${time}</p></div></div>`,
      showCancelButton: true, confirmButtonText: "✔ Yes, Accept", cancelButtonText: "Cancel",
      background: "#FAF7F2", color: "#2E1F13",
      customClass: { confirmButton: "swal-confirm-accept", cancelButton: "swal-cancel", popup: "swal-popup-beige" },
      buttonsStyling: false,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(confirmAppointment(appt._id)).unwrap();
          setSearchValue(null); setInputValue("");
          Swal.fire({ html: `<div style="font-family:'DM Sans',sans-serif;text-align:center;padding:8px 0"><div style="font-size:40px;margin-bottom:10px">🎉</div><h2 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#2D5E3A;margin:0 0 6px">Accepted!</h2><p style="font-size:13px;color:#7C6248;margin:0">Appointment with ${doctorName} confirmed.</p></div>`, background: "#FAF7F2", timer: 2200, showConfirmButton: false, customClass: { popup: "swal-popup-beige" } });
        } catch { Swal.fire({ icon: "error", title: "Failed", text: "Could not confirm. Please try again.", background: "#FAF7F2", color: "#2E1F13", customClass: { popup: "swal-popup-beige" } }); }
      }
    });
  };

  const handleReject = (appt) => {
    const doctorName = appt.name || "Unknown Doctor";
    const date = formatDate(appt.date); const time = appt.time || "—";
    Swal.fire({
      html: `<div style="font-family:'DM Sans',sans-serif;text-align:center;padding:8px 0"><div style="width:60px;height:60px;border-radius:50%;background:#FEF2F2;border:2px solid rgba(184,92,92,0.3);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:26px">❌</div><h2 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#2E1F13;margin:0 0 6px">Reject Appointment?</h2><p style="font-size:13px;color:#7C6248;margin:0 0 16px">This will cancel the appointment</p><div style="background:#FEF2F2;border:1px solid rgba(184,92,92,0.2);border-radius:10px;padding:12px 16px"><p style="font-size:14px;font-weight:700;color:#2E1F13;margin:0 0 4px">${doctorName}</p><p style="font-size:12px;color:#B0967A;margin:4px 0 0">${date} at ${time}</p></div></div>`,
      showCancelButton: true, confirmButtonText: "✕ Yes, Reject", cancelButtonText: "Keep It",
      background: "#FAF7F2", color: "#2E1F13",
      customClass: { confirmButton: "swal-confirm-reject", cancelButton: "swal-cancel", popup: "swal-popup-beige" },
      buttonsStyling: false,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(cancelAppointment(appt._id)).unwrap();
          setSearchValue(null); setInputValue("");
          Swal.fire({ html: `<div style="font-family:'DM Sans',sans-serif;text-align:center;padding:8px 0"><div style="font-size:40px;margin-bottom:10px">🚫</div><h2 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#7F1D1D;margin:0 0 6px">Rejected</h2><p style="font-size:13px;color:#7C6248;margin:0">Appointment with ${doctorName} cancelled.</p></div>`, background: "#FAF7F2", timer: 2200, showConfirmButton: false, customClass: { popup: "swal-popup-beige" } });
        } catch { Swal.fire({ icon: "error", title: "Failed", text: "Could not cancel. Please try again.", background: "#FAF7F2", color: "#2E1F13", customClass: { popup: "swal-popup-beige" } }); }
      }
    });
  };

  const handleFilterChange = (key) => { setFilter(key); setSearchValue(null); setInputValue(""); };

  const StatusChip = ({ status }) => {
    const s = normalizeStatus(status);
    const map = { pending: { cls: styles.chipPending, label: "⏳ Pending" }, confirmed: { cls: styles.chipAccepted, label: "✅ Accepted" }, accepted: { cls: styles.chipAccepted, label: "✅ Accepted" }, cancelled: { cls: styles.chipRejected, label: "❌ Rejected" }, rejected: { cls: styles.chipRejected, label: "❌ Rejected" } };
    const { cls, label } = map[s] || map.pending;
    return <span className={`${styles.chip} ${cls}`}>{label}</span>;
  };

  return (
    <>
      <style>{`
        .swal-popup-beige { border-radius:16px !important; border:1px solid #E0D5C5 !important; box-shadow:0 20px 60px rgba(46,31,19,0.15) !important; }
        .swal-confirm-accept { background:linear-gradient(135deg,#4A7C59,#2D5E3A) !important; color:#fff !important; border:none !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:700 !important; cursor:pointer !important; }
        .swal-confirm-reject { background:linear-gradient(135deg,#B85C5C,#7F1D1D) !important; color:#fff !important; border:none !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:700 !important; cursor:pointer !important; }
        .swal-cancel { background:#F0EAE0 !important; color:#7C6248 !important; border:1px solid #CFC0A8 !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:600 !important; cursor:pointer !important; }
        .appt-autocomplete .MuiOutlinedInput-root { background:#fff; border-radius:10px; font-size:13px; font-family:'DM Sans',sans-serif; color:#2E1F13; padding:2px 8px !important; }
        .appt-autocomplete .MuiOutlinedInput-root fieldset { border-color:#CFC0A8; }
        .appt-autocomplete .MuiOutlinedInput-root:hover fieldset { border-color:#C8763A; }
        .appt-autocomplete .MuiOutlinedInput-root.Mui-focused fieldset { border-color:#C8763A; border-width:1px; }
        .MuiAutocomplete-paper { border-radius:10px !important; border:1px solid #E0D5C5 !important; box-shadow:0 8px 28px rgba(46,31,19,0.10) !important; font-family:'DM Sans',sans-serif !important; }
        .MuiAutocomplete-option { font-size:13px !important; font-family:'DM Sans',sans-serif !important; color:#2E1F13 !important; padding:10px 14px !important; }
        .MuiAutocomplete-option:hover, .MuiAutocomplete-option[aria-selected="true"] { background:#F0EAE0 !important; color:#A0522D !important; }
        .MuiAutocomplete-noOptions { font-size:13px !important; font-family:'DM Sans',sans-serif !important; color:#B0967A !important; }
      `}</style>

      <div className={styles.wrapper}>

        {/* ── PAGE HEADER ── */}
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderLeft}>
            <Typography className={styles.pageTitle}>Appointments</Typography>
            <Typography className={styles.pageSub}>
              {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })} — Manage all patient appointments
            </Typography>
          </div>
          <div className={styles.filterRow}>
            {[{ key:"pending", label:"Pending", cls:"pending" }, { key:"confirmed", label:"Accepted", cls:"accepted" }].map(({ key, label, cls }) => (
              <button key={key} className={`${styles.filterPill} ${styles[cls]} ${filter === key ? styles.active : ""}`} onClick={() => handleFilterChange(key)}>{label}</button>
            ))}
          </div>
        </div>

        {/* ── KPI STRIP ── */}
        <div className={styles.kpiStrip}>
          {loading && acceptedLoading ? <KpiSkeleton /> : (
            <>
              <div className={`${styles.kpiCard} ${styles.total}`}><span className={styles.kpiIcon}>📋</span><div className={styles.kpiLabel}>Total</div><div className={styles.kpiValue}>{total}</div></div>
              <div className={`${styles.kpiCard} ${styles.pending}`}><span className={styles.kpiIcon}>⏳</span><div className={styles.kpiLabel}>Pending</div><div className={styles.kpiValue}>{pending}</div></div>
              <div className={`${styles.kpiCard} ${styles.accepted}`}><span className={styles.kpiIcon}>✅</span><div className={styles.kpiLabel}>Accepted</div><div className={styles.kpiValue}>{accepted}</div></div>
              <div className={`${styles.kpiCard} ${styles.rejected}`}><span className={styles.kpiIcon}>❌</span><div className={styles.kpiLabel}>Rejected</div><div className={styles.kpiValue}>{rejected}</div></div>
            </>
          )}
        </div>

        {/* ── TABLE SECTION ── */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>{filter === "confirmed" ? "Accepted Appointments" : "Pending Appointments"}</div>
            <Autocomplete
              className="appt-autocomplete"
              options={doctorOptions}
              getOptionLabel={(option) => typeof option === "string" ? option : option.label}
              value={searchValue}
              inputValue={inputValue}
              onChange={(_, v) => setSearchValue(v)}
              onInputChange={(_, v, reason) => { setInputValue(v); if (reason === "clear" || v === "") setSearchValue(null); }}
              isOptionEqualToValue={(o, v) => o.name === v?.name}
              noOptionsText="No doctor found"
              sx={{ width: 260 }}
              renderOption={(props, option) => (
                <li {...props} key={option.name}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Avatar sx={{ width:24, height:24, fontSize:9, fontWeight:700, bgcolor: getAvatarColor(option.name) }}>{getInitials(option.name)}</Avatar>
                    <span>{option.label}</span>
                  </Box>
                </li>
              )}
              renderInput={(params) => (
                <TextField {...params} placeholder="Search by doctor name..."
                  InputProps={{ ...params.InputProps, startAdornment: (<><InputAdornment position="start"><SearchIcon sx={{ fontSize:16, color:"#B0967A" }} /></InputAdornment>{params.InputProps.startAdornment}</>) }} />
              )}
            />
          </div>

          <TableContainer component={Paper} className={styles.tableContainer} elevation={0}>
            <Table>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.tableHeadCell}>#</TableCell>
                  <TableCell className={styles.tableHeadCell}>Doctor</TableCell>
                  <TableCell className={styles.tableHeadCell}>Date</TableCell>
                  <TableCell className={styles.tableHeadCell}>Time</TableCell>
                  <TableCell className={styles.tableHeadCell}>Status</TableCell>
                  {filter === "pending" && <TableCell className={styles.tableHeadCell}>Actions</TableCell>}
                </TableRow>
              </TableHead>

              <TableBody>
                {isLoading ? (
                  <ApptTableSkeleton rows={PAGE_SIZE} showActions={filter === "pending"} />
                ) : paginated.length > 0 ? (
                  paginated.map((appt, index) => (
                    <TableRow key={appt._id} className={styles.tableRow}>
                      <TableCell className={styles.tableCell} sx={{ color:"var(--text3) !important", fontSize:"11px !important", fontWeight:600 }}>
                        {String(startIdx + index + 1).padStart(3, "0")}
                      </TableCell>
                      <TableCell className={styles.tableCell}>
                        <div className={styles.patientRow}>
                          <Avatar className={styles.patientAvatar} sx={{ bgcolor: getAvatarColor(appt.name || ""), width:32, height:32, fontSize:11, fontWeight:700 }}>{getInitials(appt.name || "")}</Avatar>
                          <span className={styles.patientName}>{appt.name || "—"}</span>
                        </div>
                      </TableCell>
                      <TableCell className={styles.tableCell}>{formatDate(appt.date)}</TableCell>
                      <TableCell className={styles.tableCell}>{appt.time || "—"}</TableCell>
                      <TableCell className={styles.tableCell}><StatusChip status={appt.status} /></TableCell>
                      {filter === "pending" && (
                        <TableCell className={styles.tableCell}>
                          <div className={styles.actionGroup}>
                            <Button className={styles.acceptBtn} onClick={() => handleAccept(appt)} disabled={actionLoading === appt._id || normalizeStatus(appt.status) === "confirmed" || normalizeStatus(appt.status) === "accepted"} startIcon={actionLoading === appt._id ? <CircularProgress size={11} sx={{ color:"inherit" }} /> : <CheckIcon sx={{ fontSize:"13px !important" }} />}>Accept</Button>
                            <Button className={styles.rejectBtn} onClick={() => handleReject(appt)} disabled={actionLoading === appt._id || normalizeStatus(appt.status) === "cancelled" || normalizeStatus(appt.status) === "rejected"} startIcon={actionLoading === appt._id ? <CircularProgress size={11} sx={{ color:"inherit" }} /> : <CloseIcon sx={{ fontSize:"13px !important" }} />}>Reject</Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={filter === "pending" ? 6 : 5} sx={{ border:"none", padding:0 }}>
                      <div className={styles.emptyState}>
                        <Typography className={styles.emptyTitle}>No {filter === "confirmed" ? "Accepted" : "Pending"} Appointments</Typography>
                        <Typography className={styles.emptyDesc}>{inputValue.trim() ? `No appointments found for "${inputValue}".` : filter === "confirmed" ? "No appointments accepted yet." : "All appointments have been processed."}</Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* ── PAGINATION ── */}
          {isLoading ? <PaginationSkeleton /> : totalItems > 0 ? (
            <div className={styles.pagination}>
              <span className={styles.paginationInfo}>Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, totalItems)} of {totalItems}</span>
              <div className={styles.paginationControls}>
                <button className={`${styles.pageBtn} ${styles.pageBtnNav}`} onClick={() => goTo(safePage - 1)} disabled={safePage === 1}>
                  <ChevronLeftIcon sx={{ fontSize:16 }} />Prev
                </button>
                <div className={styles.pageNumbers}>
                  {getPageNumbers()[0] > 1 && (<><button className={styles.pageBtn} onClick={() => goTo(1)}>1</button>{getPageNumbers()[0] > 2 && <span className={styles.pageEllipsis}>…</span>}</>)}
                  {getPageNumbers().map((p) => <button key={p} className={`${styles.pageBtn} ${p === safePage ? styles.pageBtnActive : ""}`} onClick={() => goTo(p)}>{p}</button>)}
                  {getPageNumbers().at(-1) < totalPages && (<>{getPageNumbers().at(-1) < totalPages - 1 && <span className={styles.pageEllipsis}>…</span>}<button className={styles.pageBtn} onClick={() => goTo(totalPages)}>{totalPages}</button></>)}
                </div>
                <button className={`${styles.pageBtn} ${styles.pageBtnNav}`} onClick={() => goTo(safePage + 1)} disabled={safePage === totalPages}>
                  Next<ChevronRightIcon sx={{ fontSize:16 }} />
                </button>
              </div>
            </div>
          ) : null}

        </div>
      </div>
    </>
  );
}
