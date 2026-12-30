/**
 * Every key of the query cache. Keys are nested so that a mutation can refresh a whole area with one call:
 * `invalidateQueries({ queryKey: queryKeys.pet(petId).all })` reaches everything that is known about that pet.
 */
export const queryKeys = {
  me: ["me"],
  profile: ["profile"],

  pets: ["pets"],
  pet: (petId: string) => {
    const all = ["pet", petId] as const
    return {
      all,
      detail: [...all, "detail"],
      healthProfile: [...all, "health-profile"],
      weightLogs: [...all, "weight-logs"],
      medicalRecords: [...all, "medical-records"],
      photos: [...all, "photos"],
      access: [...all, "access"],
      healthShares: [...all, "health-shares"],
      examinations: [...all, "examinations"],
    }
  },

  ownerAppointments: ["owner-appointments"],
  bookableClinics: (search: string) => ["bookable-clinics", search],
  bookableDoctors: (clinicId?: string) => ["bookable-doctors", clinicId],
  freeSlots: {
    all: ["free-slots"],
    of: (search: { clinicId?: string; vetClinicId?: string; serviceId?: string; date: string }) => ["free-slots", search],
  },

  reminders: ["reminders"],
  reminderPreferences: ["reminder-preferences"],
  myClinicReviews: ["my-clinic-reviews"],

  chat: {
    all: ["chat"],
    conversations: ["chat", "conversations"],
    messages: (conversationId: string | null) => ["chat", "messages", conversationId],
  },
  premium: {
    all: ["premium"],
    status: ["premium", "status"],
    payment: (paymentId?: string) => ["premium", "payment", paymentId],
    promotions: ["premium", "promotions"],
    referral: ["premium", "referral"],
  },

  myClinic: ["my-clinic"],
  clinic: (clinicId: string) => {
    const all = ["clinic", clinicId] as const
    return {
      all,
      publicProfile: [...all, "public-profile"],
      location: [...all, "location"],
      doctors: [...all, "doctors"],
      schedule: [...all, "schedule"],
      paymentAccount: [...all, "payment-account"],
      petSearch: (search: string) => [...all, "pet-search", search],

      appointments: {
        list: (filters: object) => [...all, "appointments", "list", filters],
      },

      examinations: {
        ofAppointment: (appointmentId: string) => [...all, "examinations", "of-appointment", appointmentId],
        prescriptions: (examinationId: string) => [...all, "examinations", "prescriptions", examinationId],
      },

      inventory: {
        items: [...all, "inventory", "items"],
        lowStock: [...all, "inventory", "low-stock"],
      },

      billing: {
        summary: [...all, "billing", "summary"],
        revenueTrend: (range?: object) => [...all, "billing", "revenue-trend", range],
        invoiceOfAppointment: (appointmentId: string | null) => [...all, "billing", "invoice-of-appointment", appointmentId],
        invoiceOfOrder: (orderId: string | null) => [...all, "billing", "invoice-of-order", orderId],
        qrStatus: (invoiceId?: string) => [...all, "billing", "qr-status", invoiceId],
        unpaid: [...all, "billing", "unpaid"],
        refunds: [...all, "billing", "refunds"],
        transfers: (filters: object) => [...all, "billing", "transfers", filters],
      },
    }
  },

  admin: {
    all: ["admin"],
    dashboard: ["admin", "dashboard"],
    alerts: (maxItems: number) => ["admin", "alerts", maxItems],
    userBehavior: (filters: object) => ["admin", "user-behavior", filters],
    settings: ["admin", "settings"],
    roles: ["admin", "roles"],
    users: { all: ["admin", "users"], list: (filters: object) => ["admin", "users", filters] },
    clinics: { all: ["admin", "clinics"], list: (filters: object) => ["admin", "clinics", filters] },
    auditLogs: { all: ["admin", "audit-logs"], list: (filters: object) => ["admin", "audit-logs", filters] },
    feedback: { all: ["admin", "feedback"], list: (filters: object) => ["admin", "feedback", filters] },
    chatSubscriptions: ["admin", "chat-subscriptions"],
    chatVouchers: ["admin", "chat-vouchers"],
  },
}
