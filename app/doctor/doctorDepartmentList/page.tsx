"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Button, Typography, Dialog, DialogTitle, DialogContent,
  TextField, IconButton, InputAdornment, Grid, Chip, Paper,
  Autocomplete, Avatar, Drawer, Divider,
} from "@mui/material";
import AddIcon    from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon  from "@mui/icons-material/Close";
import PeopleIcon from "@mui/icons-material/People";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import {
  getDoctorDepartments, deleteDoctorDepartment, getDoctors,
} from "@/redux/slice/doctorSlice";
import DepartmentCreateForm from "@/components/doctor/DepartmentCreateForm";
import Swal from "sweetalert2";
import styles from "@/styles/departmentList.module.css";
import sk from "@/styles/Skeleton.module.css";

const DEPT_ICONS = ["🏥","🧠","🦷","🫀","👁️","🦴","👶","🩺","💊","🔬"];
const AVATAR_COLORS = ["#C8763A","#4A7C59","#3B6EA5","#B07D2A","#7C6248","#A0522D"];
const getAvatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials    = (name = "") => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

/* ─── skeleton: dept cards ── */
const DeptCardSkeleton = () => (
  <div className={sk.deptCard} style={{ background: "#fff", border: "1px solid #E0D5C5", borderRadius: 16, padding: "26px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <span className={`${sk.bone} ${sk.block}`} style={{ width: 44, height: 44, borderRadius: 12, marginBottom: 4 }} />
    <span className={`${sk.bone} ${sk.block} ${sk.w70p} ${sk.h14}`} style={{ marginBottom: 4 }} />
    <span className={`${sk.bone} ${sk.block} ${sk.w50p} ${sk.h10}`} />
    <div style={{ display: "flex", gap: 8, width: "100%", marginTop: 8 }}>
      <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ flex: 1, borderRadius: 9 }} />
      <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ flex: 1, borderRadius: 9 }} />
    </div>
    <span className={`${sk.bone} ${sk.block} ${sk.w100} ${sk.h32}`} style={{ borderRadius: 9 }} />
  </div>
);

export default function DepartmentListPage() {
  const dispatch = useDispatch();
  const { departments, doctors, loading } = useSelector((state) => state.doctor);

  const [openCreate,    setOpenCreate]    = useState(false);
  const [editData,      setEditData]      = useState(null);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  /* View Doctors drawer */
  const [drawerOpen,    setDrawerOpen]    = useState(false);
  const [drawerDept,    setDrawerDept]    = useState(null); // { _id, name }

  useEffect(() => {
    dispatch(getDoctorDepartments());
    dispatch(getDoctors()); // needed to filter doctors by dept
  }, [dispatch]);

  /* filter departments */
  let filteredDepartments = departments || [];
  if (searchQuery.trim()) {
    filteredDepartments = filteredDepartments.filter((dept) =>
      dept?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  /* doctors in the selected department */
  const deptDoctors = drawerDept
    ? (doctors || []).filter((d) => d?.department?.name === drawerDept.name || d?.department?._id === drawerDept._id)
    : [];

  const handleOpenCreate  = () => { setEditData(null); setOpenCreate(true); };
  const handleCloseCreate = () => { setOpenCreate(false); setEditData(null); dispatch(getDoctorDepartments()); };
  const handleEdit        = (dept) => { setEditData(dept); setOpenCreate(true); };

  const handleViewDoctors = (dept) => { setDrawerDept(dept); setDrawerOpen(true); };

  const handleDelete = (id) => {
    Swal.fire({
      html: `
        <div style="text-align:center;padding:8px 0;font-family:'DM Sans',sans-serif">
          <div style="width:60px;height:60px;border-radius:50%;background:#FEF2F2;border:2px solid rgba(184,92,92,0.25);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:26px">🗑️</div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#2E1F13;margin:0 0 8px">Delete Department?</h3>
          <p style="font-size:13px;color:#7C6248;margin:0">This action cannot be undone.</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      background: "#FAF7F2", color: "#2E1F13",
      buttonsStyling: false,
      customClass: { popup: "swal-beige-popup", confirmButton: "swal-btn-red", cancelButton: "swal-btn-cancel" },
    }).then(async (result) => {
      if (result.isConfirmed) {
        await dispatch(deleteDoctorDepartment(id));
        dispatch(getDoctorDepartments());
        Swal.fire({
          html: `<div style="text-align:center;font-family:'DM Sans',sans-serif;padding:8px 0"><div style="font-size:36px;margin-bottom:10px">✅</div><h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;color:#2D5E3A;margin:0">Deleted!</h3><p style="font-size:13px;color:#7C6248;margin:8px 0 0">The department has been removed.</p></div>`,
          background: "#FAF7F2", timer: 2000, showConfirmButton: false,
          customClass: { popup: "swal-beige-popup" },
        });
      }
    });
  };

  return (
    <>
      <style>{`
        .swal-beige-popup { border-radius:16px !important; border:1px solid #E0D5C5 !important; box-shadow:0 20px 60px rgba(46,31,19,0.15) !important; }
        .swal-btn-red { background:linear-gradient(135deg,#B85C5C,#7F1D1D) !important; color:#fff !important; border:none !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:700 !important; cursor:pointer !important; }
        .swal-btn-cancel { background:#F0EAE0 !important; color:#7C6248 !important; border:1px solid #CFC0A8 !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:600 !important; cursor:pointer !important; }
      `}</style>

      <div className={styles.wrapper}>

        {/* ── PAGE HEADER ── */}
        <div className={styles.pageHeader}>
          <div>
            <Typography className={styles.pageTitle}>Hospital Departments</Typography>
            <Typography className={styles.pageSubtitle}>Manage hospital departments</Typography>
          </div>
          <Button variant="contained" startIcon={<AddIcon />} className={styles.addBtn} onClick={handleOpenCreate}>
            Add New Department
          </Button>
        </div>

        {/* ── SEARCH ── */}
        <Box className={styles.searchWrap}>
          <Autocomplete
            className={styles.autocomplete}
            options={departments || []}
            getOptionLabel={(option) => option?.name || ""}
            value={selectedDoctor}
            onChange={(e, newValue) => { setSelectedDoctor(newValue); setSearchQuery(newValue?.name || ""); }}
            inputValue={searchQuery}
            onInputChange={(e, value) => { setSearchQuery(value || ""); }}
            sx={{ width: { xs: "100%", sm: "400px" } }}
            renderInput={(params) => (
              <TextField {...params} placeholder="Search departments..."
                InputProps={{ ...params.InputProps, startAdornment: (<InputAdornment position="start"><SearchIcon sx={{ color: "#B0967A", fontSize: 18 }} /></InputAdornment>) }} />
            )}
          />
        </Box>

        {/* ── DEPARTMENT CARDS ── */}
        <Grid container spacing={3}>
          {loading ? (
            [1,2,3,4,5,6].map((i) => (
              <Grid item xs={12} sm={6} md={4} key={i}><DeptCardSkeleton /></Grid>
            ))
          ) : filteredDepartments.length > 0 ? (
            filteredDepartments.map((dept, idx) => (
              <Grid item xs={12} sm={6} md={4} key={dept._id}>
                <Paper className={styles.deptCard} elevation={0}>
                  <Box className={styles.deptCardInner}>
                    <div className={styles.deptIcon}>{DEPT_ICONS[idx % DEPT_ICONS.length]}</div>
                    <Chip label="Available Today" className={styles.deptStatus} />
                    <Typography className={styles.deptTitle}>{dept.name}</Typography>
                    <Typography className={styles.deptDesc}>{dept.description}</Typography>
                    <Box className={styles.deptActions}>
                      <Button className={styles.btnEdit} onClick={() => handleEdit(dept)}>+ Edit</Button>
                      <Button className={styles.btnView} onClick={() => handleViewDoctors(dept)}>
                        <PeopleIcon sx={{ fontSize: 14, mr: 0.5 }} />
                        View Doctors
                      </Button>
                    </Box>
                    <Button className={styles.btnDelete} onClick={() => handleDelete(dept._id)}>Delete Department</Button>
                  </Box>
                </Paper>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Box className={styles.emptyState}>
                <Typography className={styles.emptyTitle}>{searchQuery.trim() ? "Department not found" : "No Departments Found"}</Typography>
                <Typography className={styles.emptyDesc}>{searchQuery.trim() ? `No department found with "${searchQuery}".` : "Try adding a new department."}</Typography>
              </Box>
            </Grid>
          )}
        </Grid>

        {/* ── CREATE / EDIT MODAL ── */}
        <Dialog open={openCreate} onClose={handleCloseCreate} maxWidth="sm" fullWidth PaperProps={{ className: styles.dialogPaper }}>
          <DialogTitle className={styles.dialogTitle} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            {editData ? "Edit Department" : "Add Department"}
            <IconButton onClick={handleCloseCreate} className={styles.dialogCloseBtn}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            <DepartmentCreateForm closeModal={handleCloseCreate} editData={editData} />
          </DialogContent>
        </Dialog>

        {/* ════════════════════════════════════
            VIEW DOCTORS — SIDE DRAWER
        ════════════════════════════════════ */}
        <Drawer
          anchor="right"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          PaperProps={{
            sx: {
              width: { xs: "100%", sm: 400 },
              background: "#FAF7F2",
              borderLeft: "1px solid #E0D5C5",
            }
          }}
        >
          {/* drawer header */}
          <Box sx={{
            background: "linear-gradient(135deg,#C8763A 0%,#7C3A14 60%,#2E1F13 100%)",
            padding: "20px 20px 18px", position: "relative",
          }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography sx={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, fontWeight: 700, color: "#FAF7F2", lineHeight: 1, mb: 0.5 }}>
                  {drawerDept?.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.55)", fontFamily: "'DM Sans',sans-serif" }}>
                  {deptDoctors.length} doctor{deptDoctors.length !== 1 ? "s" : ""} in this department
                </Typography>
              </Box>
              <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff" } }}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* doctors list */}
          <Box sx={{ padding: "16px 16px", overflowY: "auto",  flex: 1 }}>
            {deptDoctors.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {deptDoctors.map((doctor) => (
                  <Box key={doctor._id} sx={{
                    background: "#fff", border: "1px solid #E0D5C5", borderRadius: 3,
                    padding: "14px 16px", display: "flex", flexDirection: "column", gap: 1,
                    transition: "box-shadow 0.15s",
                    "&:hover": { boxShadow: "0 4px 16px rgba(46,31,19,0.08)" },
                  }}>
                    {/* top row: avatar + name + dept chip */}
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Avatar sx={{ width: 44, height: 44, fontSize: 14, fontWeight: 700, bgcolor: getAvatarColor(doctor.name), border: "2px solid #E0D5C5", flexShrink: 0 }}>
                        {getInitials(doctor.name)}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, fontWeight: 700, color: "#2E1F13", mb: 0.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {doctor.name}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#B0967A", fontFamily: "'DM Sans',sans-serif" }}>
                          {doctor?.department?.name || "General Unit"}
                        </Typography>
                      </Box>
                    </Box>

                    <Divider sx={{ borderColor: "#F0EAE0", my: 0.5 }} />

                    {/* info row */}
                    <Box display="flex" gap={2} flexWrap="wrap">
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <AccessTimeIcon sx={{ fontSize: 13, color: "#B0967A" }} />
                        <Typography sx={{ fontSize: 11.5, color: "#7C6248", fontFamily: "'DM Sans',sans-serif" }}>
                          {doctor?.schedule?.startTime && doctor?.schedule?.endTime
                            ? `${doctor.schedule.startTime} – ${doctor.schedule.endTime}` : "No schedule"}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <CurrencyRupeeIcon sx={{ fontSize: 13, color: "#B0967A" }} />
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#A0522D", fontFamily: "'DM Sans',sans-serif" }}>
                          ₹{doctor.fees || "—"}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: "center", padding: "48px 20px" }}>
                <Typography sx={{ fontSize: 36, mb: 1.5 }}>👨‍⚕️</Typography>
                <Typography sx={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, fontWeight: 700, color: "#2E1F13", mb: 0.5 }}>
                  No Doctors Yet
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#B0967A" }}>
                  No doctors are assigned to this department.
                </Typography>
              </Box>
            )}
          </Box>

          {/* drawer footer */}
          <Box sx={{ padding: "14px 16px", borderTop: "1px solid #E0D5C5", background: "#F0EAE0" }}>
            <Button fullWidth onClick={() => setDrawerOpen(false)} sx={{
              background: "linear-gradient(135deg,#C8763A,#A0522D)", color: "#FAF7F2",
              borderRadius: 2.5, fontFamily: "'DM Sans',sans-serif", fontSize: 13,
              fontWeight: 700, textTransform: "none",
              "&:hover": { opacity: 0.9 },
            }}>
              Close
            </Button>
          </Box>
        </Drawer>

      </div>
    </>
  );
}
