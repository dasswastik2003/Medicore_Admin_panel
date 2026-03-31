// "use client"

// import { getDoctorDepartments, getDoctors, updateDoctor } from '@/redux/slice/doctorSlice';
// import { yupResolver } from '@hookform/resolvers/yup';
// import { Box, Button, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
// import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import dayjs from 'dayjs';
// import Link from 'next/link';
// import { useParams, useRouter } from 'next/navigation';
// import React, { useEffect, useRef, useState } from 'react'
// import { Controller, useFieldArray, useForm } from 'react-hook-form';
// import { useDispatch, useSelector } from 'react-redux';
// import { toast } from 'sonner';
// import * as yup from "yup";
// import DeleteIcon from "@mui/icons-material/Delete";
// // import "@/styles/dashboard.css";
// // import "@/styles/doctorCreate.css";
// import { axiosInstance } from '@/api/axios/axios';


// const schema = yup.object({
//     name: yup.string().required("Name is required"),
//     specialization: yup.string().required("Specialization is required"),
//     fees: yup.string().required("Fees is required"),
//     departmentId: yup.string().required("Department is required"),
//     availableSlots: yup.array().of(
//         yup.object({
//             date: yup.date().required("Date required"),
//             startTime: yup.string().required("Start time required"),
//             endTime: yup.string().required("End time required"),
//         })
//     ),
// });
// export default function DoctorUpdate() {
//     const [loading, setLoading] = useState(false);
//     const router = useRouter()
//     const dispatch = useDispatch();
//     const departments = useSelector((state: any) => state.doctor.departments);
//     const { user } = useSelector((state) => state.auth) || {};
//     const fetchedRef = useRef(false);
//     const params = useParams()
//     const doctorId = params.id;

//     useEffect(() => {
//         if (!doctorId || fetchedRef.current) return;
//         fetchedRef.current = true
//         const fetchDoctor = async () => {
//             try {
//                 const response = await axiosInstance.get(`/admin/doctor/details/${doctorId}`);
//                 const doctorData = response.data.data
//                 if (doctorData) {
//                     const formattedSlots = doctorData.availableSlots.map((slot) => ({
//                         date: dayjs(slot.date),
//                         startTime: slot.time.split(" - ")[0],   
//                         endTime: slot.time.split(" - ")[1],
//                     }));
//                     reset({ 
//                         name: doctorData.name,
//                         specialization: doctorData.specialization,
//                         fees: doctorData.fees,
//                         departmentId: doctorData.departmentId,
//                         availableSlots: formattedSlots,
//                     });
//                 }
//             }catch(error) {
//                 toast.error("Failed to fetch doctor details");
//             }finally {
//                 dispatch(getDoctorDepartments()).unwrap()

//             }
//         }
//         if (doctorId) fetchDoctor()
//     }, [doctorId, dispatch]);

//     const {
//         register,
//         handleSubmit,
//         reset,
//         control,
//         formState: { errors },
//     } = useForm({
//         resolver: yupResolver(schema),
//         defaultValues: {
//             availableSlots: [{ date: null, startTime: "", endTime: "" }],
//         },
//     });

//     const { fields, append, remove } = useFieldArray({
//         control,
//         name: "availableSlots",
//     });

//     // useEffect(() => {
//     //     dispatch(getDoctorDepartments()).unwrap();
//     // }, [dispatch]);

//     const onSubmit = async (data: any) => {

//         const formattedData = {
//             ...data,
//             availableSlots: data.availableSlots.map((slot: any) => ({
//                 date: dayjs(slot.date).format("YYYY-MM-DD"),
//                 time: `${slot.startTime} - ${slot.endTime}`,
//             })),
//         };

//         setLoading(true);

//         try {
//             await dispatch(updateDoctor({ id: doctorId, ...formattedData })).unwrap();
//             await dispatch(getDoctors()).unwrap();
//             toast.success("Doctor updated successfully");
//             router.push("/doctor/adminDashboard")
//             router.refresh()
//         } catch (error) {
//             toast.error("Failed to update doctor");
//         } finally {
//             setLoading(false);
//         }
//     };
//     return (
//         <LocalizationProvider dateAdapter={AdapterDayjs}>
//             <div className="doctor-form-wrapper">

//                 <Typography className="form-title" variant="h4">
//                     Update the Doctor
//                 </Typography>

//                 <div className="form-card">

//                     <form onSubmit={handleSubmit(onSubmit)}>

//                         <TextField
//                             className="form-input"
//                             {...register("name")}
//                             label="Doctor Name"
//                             fullWidth
//                             margin="normal"
//                             error={!!errors.name}
//                             helperText={errors.name?.message}
//                         />

//                         <TextField
//                             className="form-input"
//                             select
//                             label="Department"
//                             fullWidth
//                             margin="normal"
//                             {...register("departmentId")}
//                             error={!!errors.departmentId}
//                             helperText={errors.departmentId?.message}
//                         >
//                             {departments?.map((data) => (
//                                 <MenuItem key={data._id} value={data._id}>
//                                     {data.name}
//                                 </MenuItem>
//                             ))}
//                         </TextField>

//                         <TextField
//                             className="form-input"
//                             {...register("specialization")}
//                             label="Specialization"
//                             fullWidth
//                             margin="normal"
//                             error={!!errors.specialization}
//                             helperText={errors.specialization?.message}
//                         />

//                         <TextField
//                             className="form-input"
//                             {...register("fees")}
//                             label="Fees"
//                             fullWidth
//                             margin="normal"
//                             error={!!errors.fees}
//                             helperText={errors.fees?.message}
//                         />

//                         {/* SLOT SECTION */}

//                         <Typography className="slot-title">
//                             Available Slots
//                         </Typography>

//                         <Stack spacing={2} alignItems={"center"} >

//                             {fields.map((field, index) => (

//                                 <Paper
//                                     key={field.id}
//                                     className="slot-card"
//                                     sx={{
//                                         p: 2,
//                                         display: "flex",
//                                         gap: 2,
//                                     }}
//                                 >

//                                     <Controller
//                                         control={control}
//                                         name={`availableSlots.${index}.date`}
//                                         render={({ field }) => (
//                                             <DatePicker
//                                                 label="Date"
//                                                 value={field.value}
//                                                 onChange={field.onChange}
//                                             />
//                                         )}
//                                     />

//                                     <TextField
//                                         type="time"
//                                         label="Start"
//                                         {...register(`availableSlots.${index}.startTime`)}
//                                         InputLabelProps={{ shrink: true }}
//                                         error={!!errors?.availableSlots?.[index]?.startTime}
//                                         helperText={
//                                             errors?.availableSlots?.[index]?.startTime?.message
//                                         }
//                                     />

//                                     <TextField
//                                         type="time"
//                                         label="End"
//                                         {...register(`availableSlots.${index}.endTime`)}
//                                         InputLabelProps={{ shrink: true }}
//                                         error={!!errors?.availableSlots?.[index]?.endTime}
//                                         helperText={
//                                             errors?.availableSlots?.[index]?.endTime?.message
//                                         }
//                                     />

//                                     <IconButton
//                                         color="error"
//                                         onClick={() => remove(index)}
//                                     >
//                                         <DeleteIcon />
//                                     </IconButton>

//                                 </Paper>

//                             ))}

//                         </Stack>

//                         <Button
//                             variant="outlined"
//                             className="add-slot-btn"
//                             onClick={() =>
//                                 append({
//                                     date: null,
//                                     startTime: "",
//                                     endTime: "",
//                                 })
//                             }
//                         >
//                             + Add Slot
//                         </Button>

//                         {errors.availableSlots && (
//                             <Typography color="error" mt={1}>
//                                 {errors.availableSlots.message}
//                             </Typography>
//                         )}

//                         <Button
//                             type="submit"
//                             variant="contained"
//                             fullWidth
//                             className="submit-btn"
//                         >
//                             Update Doctor
//                         </Button>

//                     </form>

//                 </div>

//             </div>
//         </LocalizationProvider>
//     )
// }
