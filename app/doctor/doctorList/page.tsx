"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar, Button, Chip, Dialog, DialogContent, DialogTitle,
  TextField, Typography, Box, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, InputAdornment,
  Autocomplete, FormControl, InputLabel, Select, MenuItem, Divider,
} from "@mui/material";
import SearchIcon      from "@mui/icons-material/Search";
import VisibilityIcon  from "@mui/icons-material/Visibility";
import EditIcon        from "@mui/icons-material/Edit";
import DeleteIcon      from "@mui/icons-material/Delete";
import CloseIcon       from "@mui/icons-material/Close";
import AddIcon         from "@mui/icons-material/Add";
import ChevronLeftIcon  from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AccessTimeIcon  from "@mui/icons-material/AccessTime";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import Swal from "sweetalert2";
import { getDoctors, deleteDoctor, getDoctorDetails } from "@/redux/slice/doctorSlice";
import DoctorCreateForm from "@/components/doctor/DoctorCreateForm";
import DoctorUpdate     from "@/components/doctor/doctorEdit";
import styles from "@/styles/DoctorList.module.css";
import sk     from "@/styles/Skeleton.module.css";

const PAGE_SIZE = 5;

const AVATAR_COLORS = ["#C8763A","#4A7C59","#3B6EA5","#B07D2A","#7C6248","#A0522D"];
const getAvatarColor = (name = "") => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials    = (name = "") => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

/* ─── Skeleton rows ── */
const DoctorTableSkeleton = ({ rows = PAGE_SIZE }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <TableRow key={i} className={sk.tableRow}>
        <TableCell><div className={`${sk.flex} ${sk.gap10}`}><span className={`${sk.bone} ${sk.w48} ${sk.h48} ${sk.circle}`} /><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 120 }} /></div></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.h22} ${sk.pill}`} style={{ width: 90 }} /></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 110, borderRadius: 6 }} /></TableCell>
        <TableCell><span className={`${sk.bone} ${sk.block} ${sk.h12}`} style={{ width: 50 }} /></TableCell>
        <TableCell><div className={`${sk.flex} ${sk.gap6}`}><span className={`${sk.bone} ${sk.w32} ${sk.h32}`} style={{ borderRadius: 8 }} /><span className={`${sk.bone} ${sk.w32} ${sk.h32}`} style={{ borderRadius: 8 }} /><span className={`${sk.bone} ${sk.w32} ${sk.h32}`} style={{ borderRadius: 8 }} /></div></TableCell>
      </TableRow>
    ))}
  </>
);

const PaginationSkeleton = () => (
  <div className={styles.pagination}>
    <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 90, borderRadius: 9 }} />
    <div className={styles.pageNumbers}>
      {[1,2,3].map(i => <span key={i} className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 36, borderRadius: 9 }} />)}
    </div>
    <span className={`${sk.bone} ${sk.block} ${sk.h32}`} style={{ width: 90, borderRadius: 9 }} />
  </div>
);

/* ─── Swal theme helper ── */
const swalBeige = {
  background: "#FAF7F2",
  color: "#2E1F13",
  customClass: { popup: "swal-beige-popup" },
};

export default function Page() {
  const dispatch = useDispatch();
  const { doctors, doctorDetails, loading } = useSelector((state) => state.doctor);

  const [openDetails, setOpenDetails]           = useState(false);
  const [openCreate,  setOpenCreate]            = useState(false);
  const [openEdit,    setOpenEdit]              = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [searchQuery,      setSearchQuery]      = useState("");
  const [currentPage,      setCurrentPage]      = useState(1);

  useEffect(() => { dispatch(getDoctors()); }, [dispatch]);
  useEffect(() => { setCurrentPage(1); }, [searchQuery, departmentFilter]);

  const handleOpenDetails = async (id) => {
    await dispatch(getDoctorDetails(id));
    setOpenDetails(true);
  };

  const handleOpenCreate  = () => setOpenCreate(true);
  const handleCloseCreate = () => { setOpenCreate(false); dispatch(getDoctors()); };
  const handleOpenEdit    = (id) => { setSelectedDoctorId(id); setOpenEdit(true); };
  const handleCloseEdit   = () => { setOpenEdit(false); setSelectedDoctorId(null); dispatch(getDoctors()); };

  const handleDelete = (id, name) => {
    Swal.fire({
      ...swalBeige,
      html: `
        <div style="text-align:center;padding:8px 0;font-family:'DM Sans',sans-serif">
          <div style="width:60px;height:60px;border-radius:50%;background:#FEF2F2;border:2px solid rgba(184,92,92,0.25);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:26px">🗑️</div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#2E1F13;margin:0 0 8px">Delete Doctor?</h3>
          <p style="font-size:13px;color:#7C6248;margin:0 0 14px">You are about to permanently delete</p>
          <div style="background:#FEF2F2;border:1px solid rgba(184,92,92,0.2);border-radius:10px;padding:10px 16px">
            <p style="font-size:14px;font-weight:700;color:#2E1F13;margin:0">${name || "this doctor"}</p>
          </div>
          <p style="font-size:11px;color:#B0967A;margin:12px 0 0">This action cannot be undone.</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup:         "swal-beige-popup",
        confirmButton: "swal-btn-red",
        cancelButton:  "swal-btn-cancel",
      },
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(deleteDoctor(id));
        dispatch(getDoctors());
        Swal.fire({
          ...swalBeige,
          html: `<div style="text-align:center;font-family:'DM Sans',sans-serif;padding:8px 0"><div style="font-size:40px;margin-bottom:10px">✅</div><h3 style="font-family:'Cormorant Garamond',serif;font-size:22px;color:#2D5E3A;margin:0">Doctor Deleted</h3><p style="font-size:13px;color:#7C6248;margin:8px 0 0">${name} has been removed.</p></div>`,
          timer: 2000,
          showConfirmButton: false,
        });
      }
    });
  };

  /* filtering + pagination */
  let filteredDoctors = doctors || [];
  if (departmentFilter !== "all") filteredDoctors = filteredDoctors.filter((d) => d?.department?.name === departmentFilter);
  if (searchQuery.trim()) filteredDoctors = filteredDoctors.filter((d) => d?.name?.toLowerCase().includes(searchQuery.toLowerCase()));

  const totalItems = filteredDoctors.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage   = Math.min(currentPage, totalPages);
  const startIdx   = (safePage - 1) * PAGE_SIZE;
  const paginated  = filteredDoctors.slice(startIdx, startIdx + PAGE_SIZE);

  const goTo   = (p) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));
  const getPageNumbers = () => {
    const pages = [], range = 2;
    for (let i = Math.max(1, safePage - range); i <= Math.min(totalPages, safePage + range); i++) pages.push(i);
    return pages;
  };

  return (
    <>
      {/* Swal global styles */}
      <style>{`
        .swal-beige-popup { border-radius:16px !important; border:1px solid #E0D5C5 !important; box-shadow:0 20px 60px rgba(46,31,19,0.15) !important; }
        .swal-btn-red { background:linear-gradient(135deg,#B85C5C,#7F1D1D) !important; color:#fff !important; border:none !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:700 !important; cursor:pointer !important; }
        .swal-btn-red:hover { opacity:0.9 !important; }
        .swal-btn-cancel { background:#F0EAE0 !important; color:#7C6248 !important; border:1px solid #CFC0A8 !important; padding:10px 22px !important; border-radius:9px !important; font-family:'DM Sans',sans-serif !important; font-size:13px !important; font-weight:600 !important; cursor:pointer !important; }
        .swal-btn-cancel:hover { background:#E8DFD0 !important; }
      `}</style>

      <div className={styles.wrapper}>
        <div className={styles.card}>

          {/* ── HEADER ── */}
          <div className={styles.header}>
            <div>
              <Typography className={styles.title}>Doctors List</Typography>
              <Typography className={styles.subtitle}>Manage hospital doctors</Typography>
            </div>
            <Button variant="contained" startIcon={<AddIcon />} className={styles.addBtn} onClick={handleOpenCreate}>
              Add Doctor
            </Button>
          </div>

          {/* ── SEARCH + FILTER ── */}
          <div className={styles.searchRow}>
            <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
              <Autocomplete
                className={styles.autocomplete}
                options={doctors || []}
                getOptionLabel={(option) => option?.name || ""}
                value={null}
                inputValue={searchQuery}
                onInputChange={(e, value) => setSearchQuery(value || "")}
                sx={{ width: { xs: "100%", sm: "340px" } }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search doctors by Name..."
                    InputProps={{ ...params.InputProps, startAdornment: (<InputAdornment position="start"><SearchIcon sx={{ color: "#B0967A", fontSize: 18 }} /></InputAdornment>) }} />
                )}
              />
              <FormControl className={styles.selectControl} sx={{ minWidth: 200 }}>
                <InputLabel>Filter by Department</InputLabel>
                <Select value={departmentFilter} label="Filter by Department" onChange={(e) => setDepartmentFilter(e.target.value)}>
                  <MenuItem value="all">All Departments</MenuItem>
                  {[...new Set((doctors || []).map((d) => d?.department?.name).filter(Boolean))].map(
                    (spec) => <MenuItem key={spec} value={spec}>{spec}</MenuItem>
                  )}
                </Select>
              </FormControl>
            </Box>
          </div>

          {/* ── TABLE ── */}
          <TableContainer component={Paper} className={styles.tableContainer}>
            <Table>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell className={styles.tableHeadCell}>Practitioner</TableCell>
                  <TableCell className={styles.tableHeadCell}>Specialization</TableCell>
                  <TableCell className={styles.tableHeadCell}>Timing</TableCell>
                  <TableCell className={styles.tableHeadCell}>Fees</TableCell>
                  <TableCell className={styles.tableHeadCell}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <DoctorTableSkeleton />
                ) : paginated.length > 0 ? (
                  paginated.map((doctor) => (
                    <TableRow key={doctor._id} className={styles.tableRow}>
                      <TableCell className={styles.tableCell}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <Avatar sx={{ width: 38, height: 38, fontSize: 13, fontWeight: 700, bgcolor: getAvatarColor(doctor.name), border: "2px solid #E0D5C5" }}>
                            {getInitials(doctor.name)}
                          </Avatar>
                          <p className={styles.doctorName}>{doctor.name}</p>
                        </Box>
                      </TableCell>
                      <TableCell className={styles.tableCell}>
                        <Chip label={doctor?.department?.name || "General Unit"} className={styles.deptChip} size="small" />
                      </TableCell>
                      <TableCell className={styles.tableCell}>
                        <span className={styles.timing}>
                          {doctor?.schedule?.startTime && doctor?.schedule?.endTime
                            ? `${doctor.schedule.startTime} – ${doctor.schedule.endTime}` : "No Time"}
                        </span>
                      </TableCell>
                      <TableCell className={`${styles.tableCell} ${styles.fees}`}>₹{doctor.fees || 1500}</TableCell>
                      <TableCell className={styles.tableCell}>
                        <div className={styles.actions}>
                          <IconButton className={styles.viewBtn} onClick={() => handleOpenDetails(doctor._id)} size="small"><VisibilityIcon sx={{ fontSize: 16 }} /></IconButton>
                          <IconButton className={styles.editBtn} size="small" onClick={() => handleOpenEdit(doctor._id)}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                          <IconButton className={styles.deleteBtn} onClick={() => handleDelete(doctor._id, doctor.name)} size="small"><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ border: "none", padding: 0 }}>
                      <Box className={styles.emptyState}>
                        <Typography className={styles.emptyTitle}>{searchQuery.trim() ? "Doctor not found" : "No Doctors Found"}</Typography>
                        <Typography className={styles.emptyDesc}>{searchQuery.trim() ? `No doctor found with name "${searchQuery}".` : "Try adjusting your search or department filter."}</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* ── PAGINATION ── */}
          {loading ? <PaginationSkeleton /> : totalItems > 0 ? (
            <div className={styles.pagination}>
              <span className={styles.paginationInfo}>Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, totalItems)} of {totalItems}</span>
              <div className={styles.paginationControls}>
                <button className={`${styles.pageBtn} ${styles.pageBtnNav}`} onClick={() => goTo(safePage - 1)} disabled={safePage === 1}>
                  <ChevronLeftIcon sx={{ fontSize: 16 }} />Prev
                </button>
                <div className={styles.pageNumbers}>
                  {getPageNumbers()[0] > 1 && (<><button className={styles.pageBtn} onClick={() => goTo(1)}>1</button>{getPageNumbers()[0] > 2 && <span className={styles.pageEllipsis}>…</span>}</>)}
                  {getPageNumbers().map((p) => <button key={p} className={`${styles.pageBtn} ${p === safePage ? styles.pageBtnActive : ""}`} onClick={() => goTo(p)}>{p}</button>)}
                  {getPageNumbers()[getPageNumbers().length - 1] < totalPages && (<>{getPageNumbers()[getPageNumbers().length - 1] < totalPages - 1 && <span className={styles.pageEllipsis}>…</span>}<button className={styles.pageBtn} onClick={() => goTo(totalPages)}>{totalPages}</button></>)}
                </div>
                <button className={`${styles.pageBtn} ${styles.pageBtnNav}`} onClick={() => goTo(safePage + 1)} disabled={safePage === totalPages}>
                  Next<ChevronRightIcon sx={{ fontSize: 16 }} />
                </button>
              </div>
            </div>
          ) : null}

        </div>

        {/* ════════════════════════════════════
            VIEW DOCTOR MODAL — beautiful design
        ════════════════════════════════════ */}
        <Dialog
          open={openDetails}
          onClose={() => setOpenDetails(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ className: styles.dialogPaper }}
        >
          <div className={styles.viewModalBanner}>
            <IconButton onClick={() => setOpenDetails(false)} className={styles.viewModalClose}>
              <CloseIcon sx={{ fontSize: 18, color: "#FAF7F2" }} />
            </IconButton>
          </div>

          <DialogContent className={styles.viewModalContent}>
            {/* avatar */}
            <div className={styles.viewAvatarWrap}>
              <Avatar sx={{
                width: 72, height: 72, fontSize: 22, fontWeight: 800,
                bgcolor: getAvatarColor(doctorDetails?.name || ""),
                border: "3px solid #fff",
                boxShadow: "0 4px 16px rgba(46,31,19,0.15)",
              }}>
                {getInitials(doctorDetails?.name || "")}
              </Avatar>
            </div>

            <Typography className={styles.viewName}>{doctorDetails?.name || "—"}</Typography>
            <Typography className={styles.viewSpec}>{doctorDetails?.specialization || doctorDetails?.department?.name || "—"}</Typography>

            <Divider sx={{ my: 2, borderColor: "#E0D5C5" }} />

            {/* info grid */}
            <div className={styles.viewGrid}>
              <div className={styles.viewField}>
                <div className={styles.viewFieldIcon} style={{ background: "#FDF0E6" }}>
                  <LocalHospitalIcon sx={{ fontSize: 15, color: "#C8763A" }} />
                </div>
                <div>
                  <div className={styles.viewFieldLabel}>Department</div>
                  <div className={styles.viewFieldValue}>{doctorDetails?.department?.name || "—"}</div>
                </div>
              </div>

              <div className={styles.viewField}>
                <div className={styles.viewFieldIcon} style={{ background: "#E8F2EC" }}>
                  <AccessTimeIcon sx={{ fontSize: 15, color: "#4A7C59" }} />
                </div>
                <div>
                  <div className={styles.viewFieldLabel}>Schedule</div>
                  <div className={styles.viewFieldValue}>
                    {doctorDetails?.schedule?.startTime && doctorDetails?.schedule?.endTime
                      ? `${doctorDetails.schedule.startTime} – ${doctorDetails.schedule.endTime}`
                      : "Not set"}
                  </div>
                </div>
              </div>

              <div className={styles.viewField}>
                <div className={styles.viewFieldIcon} style={{ background: "#FDF5E6" }}>
                  <CurrencyRupeeIcon sx={{ fontSize: 15, color: "#B07D2A" }} />
                </div>
                <div>
                  <div className={styles.viewFieldLabel}>Consultation Fees</div>
                  <div className={styles.viewFieldValue}>₹{doctorDetails?.fees || "—"}</div>
                </div>
              </div>

              <div className={styles.viewField}>
                <div className={styles.viewFieldIcon} style={{ background: "#EEF3FB" }}>
                  <span style={{ fontSize: 14 }}>🩺</span>
                </div>
                <div>
                  <div className={styles.viewFieldLabel}>Slot Duration</div>
                  <div className={styles.viewFieldValue}>{doctorDetails?.slotDuration ? `${doctorDetails.slotDuration} min` : "—"}</div>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              onClick={() => setOpenDetails(false)}
              className={styles.viewCloseBtn}
            >
              Close
            </Button>
          </DialogContent>
        </Dialog>

        {/* ── CREATE DOCTOR MODAL ── */}
        <Dialog open={openCreate} onClose={handleCloseCreate} maxWidth="md" fullWidth PaperProps={{ className: styles.dialogPaper }}>
          <DialogTitle className={styles.dialogTitle}>
            Add Doctor
            <IconButton onClick={handleCloseCreate} className={styles.dialogCloseBtn}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            <DoctorCreateForm closeModal={handleCloseCreate} />
          </DialogContent>
        </Dialog>

        {/* ── EDIT DOCTOR MODAL ── */}
        <Dialog open={openEdit} onClose={handleCloseEdit} maxWidth="md" fullWidth PaperProps={{ className: styles.dialogPaper }}>
          <DialogTitle className={styles.dialogTitle}>
            Edit Doctor
            <IconButton onClick={handleCloseEdit} className={styles.dialogCloseBtn}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            {selectedDoctorId && (
              <DoctorUpdate
                key={selectedDoctorId}
                id={selectedDoctorId}
                closeModal={handleCloseEdit}
              />
            )}
          </DialogContent>
        </Dialog>

      </div>
    </>
  );
}
