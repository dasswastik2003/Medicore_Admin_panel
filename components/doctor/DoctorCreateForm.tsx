"use client";

import React, { useEffect } from "react";
import {
  Button,
  TextField,
  Typography,
  Stack,
  Paper,
  MenuItem,
  Box,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import {
  createDoctor,
  getDoctorDepartments,
  getDoctors,
} from "@/redux/slice/doctorSlice";
import { toast } from "sonner";
import styles from "@/styles/DoctorCreateForm.module.css";

/* ── schema — untouched ── */
const schema = yup.object({
  name: yup.string().required("Name is required"),
  // specialization: yup.string().required("Specialization is required"),
  fees: yup.string().required("Fees is required"),
  departmentId: yup.string().required("Department is required"),
  schedule: yup.object({
    startTime: yup.string().required("Start time is required"),
    endTime: yup.string().required("End time is required"),
    slotDuration: yup.number().required("Slot duration is required"),
  }),
});

export default function DoctorCreateForm({ closeModal }) {

  /* ── all original logic — untouched ── */
  const dispatch = useDispatch();
  const departments = useSelector((state) => state.doctor.departments);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      // specialization: "",
      fees: "",
      departmentId: "",
      schedule: {
        startTime: "",
        endTime: "",
        slotDuration: "",
      },
    },
  });

  useEffect(() => {
    dispatch(getDoctorDepartments());
  }, [dispatch]);

  const onSubmit = async (data) => {
    try {
      await dispatch(createDoctor(data)).unwrap();
      dispatch(getDoctors());
      toast.success("Doctor created successfully");
      closeModal();
    } catch (error) {
      toast.error("Failed to create doctor");
    }
  };

  /* ── render ── */
  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.formWrap}>

      {/* ── BANNER ── */}
      <div className={styles.banner}>
        <Typography className={styles.bannerTitle}>Add New Doctor</Typography>
        <Typography className={styles.bannerSub}>
          Fill the details to register a doctor
        </Typography>
      </div>

      {/* ── DOCTOR NAME ── */}
      <TextField
        label="Doctor Name"
        fullWidth
        className={styles.field}
        {...register("name")}
        error={!!errors.name}
        helperText={errors.name?.message}
      />

      {/* ── DEPARTMENT SELECT ── */}
      <TextField
        select
        label="Department"
        fullWidth
        defaultValue=""
        className={styles.field}
        {...register("departmentId")}
        error={!!errors.departmentId}
        helperText={errors.departmentId?.message}
      >
        {departments?.map((dept) => (
          <MenuItem key={dept._id} value={dept._id}>
            {dept.name}
          </MenuItem>
        ))}
      </TextField>

      {/* ── FEES ── */}
      <TextField
        label="Fees"
        fullWidth
        className={styles.field}
        {...register("fees")}
        error={!!errors.fees}
        helperText={errors.fees?.message}
      />

      {/* ── SCHEDULE ── */}
      <Typography className={styles.scheduleLabel}>
        Schedule
      </Typography>

      <Paper className={styles.schedulePaper}>
        <Stack direction="row" spacing={2}>

          <TextField
            type="time"
            label="Start Time"
            className={styles.timeField}
            {...register("schedule.startTime")}
            InputLabelProps={{ shrink: true }}
            error={!!errors.schedule?.startTime}
            helperText={errors.schedule?.startTime?.message}
          />

          <TextField
            type="time"
            label="End Time"
            className={styles.timeField}
            {...register("schedule.endTime")}
            InputLabelProps={{ shrink: true }}
            error={!!errors.schedule?.endTime}
            helperText={errors.schedule?.endTime?.message}
          />

          <TextField
            type="number"
            label="Slot Duration (mins)"
            className={styles.timeField}
            {...register("schedule.slotDuration")}
            InputLabelProps={{ shrink: true }}
            error={!!errors.schedule?.slotDuration}
            helperText={errors.schedule?.slotDuration?.message}
          />

        </Stack>
      </Paper>

      {/* ── SUBMIT ── */}
      <Button
        type="submit"
        variant="contained"
        className={styles.submitBtn}
      >
        Add Doctor
      </Button>

    </form>
  );
}
