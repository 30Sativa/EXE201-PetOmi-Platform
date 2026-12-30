import { useQuery } from "@tanstack/react-query"
import { User } from "lucide-react"

import ChoiceCard from "@/components/dashboard/owner/appointments/ChoiceCard"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { queryKeys } from "@/lib/queryKeys"
import { getClinicDoctorsApi } from "@/services/appointments.service"
import type { ClinicDoctorResponse } from "@/types"

interface DoctorStepProps {
  clinicId: string
  chosen: ClinicDoctorResponse | null
  onChoose: (doctor: ClinicDoctorResponse) => void
}

export default function DoctorStep({ clinicId, chosen, onChoose }: DoctorStepProps) {
  const doctors = useQuery({
    queryKey: queryKeys.bookableDoctors(clinicId),
    queryFn: () => getClinicDoctorsApi(clinicId),
  })

  return (
    <WhenLoaded query={doctors}>
      {(all) =>
        all.length === 0 ? (
          <p className="py-8 text-center text-sm text-po-text-muted">Không có bác sĩ nào tại phòng khám này.</p>
        ) : (
          <div className="grid gap-2">
            {all.map((doctor) => (
              <ChoiceCard
                key={doctor.vetClinicId}
                title={doctor.fullName}
                subtitle={doctor.specialization}
                imageUrl={doctor.avatarUrl}
                icon={<User className="size-4" />}
                isChosen={doctor.vetClinicId === chosen?.vetClinicId}
                onChoose={() => onChoose(doctor)}
              />
            ))}
          </div>
        )
      }
    </WhenLoaded>
  )
}
