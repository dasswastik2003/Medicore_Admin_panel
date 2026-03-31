export const endpoints ={
    auth:{
        signIn: "/admin/auth/login",
    },
    doctor: {
        doctorCreate: "/admin/doctor/create",
        doctorList: "/admin/doctor/list",
        departmentCreate: "/admin/doctor/department",
        departmentList: "/admin/departments/list",
        doctorDelete: "/admin/doctor/delete",
        doctorUpdate: "/admin/doctor/update",
        doctorDetails: `/admin/doctor/details`,
        doctorNameSearch: "/admin/department/doctors",
        departmentDelete: "/admin/department/delete",
        },
    appoinment: {
        appointmentList: "/admin/doctor/appointment/list",
        appointmentConfirm: "/admin/doctor/appointment",
        appointmentCancelled: "/admin/doctor/appointment/cancelld",
        appointmentAcceptedList: "/admin/appointment/acceptedlist",

    }
}


export const collectionOfEndpoints:string[]=[
    endpoints.auth.signIn,
    endpoints.doctor.doctorCreate,
    endpoints.doctor.doctorList,
    endpoints.doctor.departmentCreate,
    endpoints.doctor.departmentList,
    endpoints.doctor.doctorDelete,
    endpoints.doctor.doctorUpdate,
    endpoints.doctor.doctorNameSearch,
    endpoints.appoinment.appointmentList,
    endpoints.appoinment.appointmentConfirm,
    endpoints.appoinment.appointmentCancelled,
    endpoints.appoinment.appointmentAcceptedList,
]

