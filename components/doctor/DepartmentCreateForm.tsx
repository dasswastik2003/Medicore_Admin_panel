"use client";

import React from "react";
import { Button, TextField, Typography, Box } from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { createDoctorDepartment } from "@/redux/slice/doctorSlice";
import { toast } from "sonner";
import styles from "@/styles/DepartmentCreateForm.module.css";

/* ── schema — untouched ── */
const schema = yup.object({
  name: yup.string().required("Department name is required"),
  description: yup.string().required("Description is required"),
});

export default function DepartmentCreateForm({ closeModal, editData = null }) {

  /* ── all original logic — untouched ── */
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: editData || {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      if (editData) {
        await dispatch(updateDoctorDepartment({ id: editData._id, data })).unwrap();
        toast.success("Department updated successfully");
      } else {
        await dispatch(createDoctorDepartment(data)).unwrap();
        toast.success("Department created successfully");
      }
      closeModal();
      reset();
    } catch (error) {
      toast.error(editData ? "Failed to update department" : "Failed to create department");
      console.error("Department operation error:", error);
    }
  };

  /* ── render ── */
  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.formWrap}>

      {/* ── BANNER ── */}
      <div className={styles.banner}>
        <Typography className={styles.bannerTitle}>
          {editData ? "Edit Department" : "Add New Department"}
        </Typography>
        <Typography className={styles.bannerSub}>
          {editData
            ? "Update department details"
            : "Fill the details to create a department"}
        </Typography>
      </div>

      {/* ── FIELDS ── */}
      <TextField
        label="Department Name"
        fullWidth
        className={styles.field}
        {...register("name")}
        error={!!errors.name}
        helperText={errors.name?.message}
        autoComplete="off"
      />

      <TextField
        label="Description"
        fullWidth
        multiline
        rows={3}
        className={styles.field}
        {...register("description")}
        error={!!errors.description}
        helperText={errors.description?.message}
        autoComplete="off"
      />

      {/* ── BUTTONS ── */}
      <Box className={styles.btnRow}>
        <Button
          type="button"
          variant="outlined"
          className={styles.cancelBtn}
          onClick={closeModal}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          className={styles.submitBtn}
        >
          {editData ? "Update Department" : "Create Department"}
        </Button>
      </Box>

    </form>
  );
}
