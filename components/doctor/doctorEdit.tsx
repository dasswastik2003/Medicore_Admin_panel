"use client"

import { getDoctorDepartments, getDoctors, updateDoctor } from '@/redux/slice/doctorSlice';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import * as yup from "yup";
import DeleteIcon from "@mui/icons-material/Delete";
// import "@/styles/dashboard.css";
import styles from "@/styles/DoctorCreateForm.module.css";
import { axiosInstance } from '@/api/axios/axios';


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
export default function DoctorUpdate({ id, closeModal }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter()
    const dispatch = useDispatch();
    const departments = useSelector((state: any) => state.doctor.departments);
    const { user } = useSelector((state) => state.auth) || {};
    const fetchedRef = useRef(false);
    const params = useParams()
    const doctorId = id;

    useEffect(() => {
        if (!doctorId || fetchedRef.current) return;
        fetchedRef.current = true;

        const fetchDoctor = async () => {
            try {
                const response = await axiosInstance.get(`/admin/doctor/details/${doctorId}`);
                const doctorData = response.data.data;

                console.log("doctorData:", doctorData);

                if (doctorData) {
                    reset({
                        name: doctorData.name || "",
                        fees: doctorData.fees || "",
                        departmentId: doctorData.departmentId || "",
                        schedule: {
                            startTime: doctorData.schedule?.startTime || "",
                            endTime: doctorData.schedule?.endTime || "",
                            slotDuration: doctorData.schedule?.slotDuration || "",
                        },
                    });
                }
            } catch (error) {
                console.log("error", error);
                toast.error("Failed to fetch doctor details");
            } finally {
                dispatch(getDoctorDepartments());
            }
        };

        fetchDoctor();
    }, [doctorId, dispatch]);

    const {
        register,
        handleSubmit,
        reset,
        control,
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

    // const { fields, append, remove } = useFieldArray({
    //     control,
    //     name: "availableSlots",
    // });

    // useEffect(() => {
    //     dispatch(getDoctorDepartments()).unwrap();
    // }, [dispatch]);

    const onSubmit = async (data: any) => {

        const formattedData = {
            name: data.name,
            fees: data.fees,
            departmentId: data.departmentId,
            schedule: {
                startTime: data.schedule.startTime,
                endTime: data.schedule.endTime,
                slotDuration: Number(data.schedule.slotDuration),
            },
        };

        setLoading(true);

        try {
            await dispatch(updateDoctor({ id: doctorId, data: formattedData, })).unwrap();
            await dispatch(getDoctors()).unwrap();
            toast.success("Doctor updated successfully");
            closeModal()
            router.refresh()
        } catch (error) {
            toast.error("Failed to update doctor");
        } finally {
            setLoading(false);
        }
    };
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="doctor-form-wrapper">

                <Typography className="form-title" variant="h4">
                    Update the Doctor
                </Typography>

                <div className="form-card">

                    <form onSubmit={handleSubmit(onSubmit)}>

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
                            Update Doctor
                        </Button>

                    </form>

                </div>

            </div>
        </LocalizationProvider>
    )
}
