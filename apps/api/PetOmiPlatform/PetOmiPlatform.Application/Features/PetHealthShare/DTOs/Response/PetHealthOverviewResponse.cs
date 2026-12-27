namespace PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response
{
    public class PetHealthOverviewResponse
    {
        public PetHealthOverviewPetResponse Pet { get; set; } = null!;
        public PetHealthOverviewOwnerResponse? Owner { get; set; }
        public PetHealthOverviewProfileResponse? HealthProfile { get; set; }
        public List<PetHealthOverviewAlertResponse> Alerts { get; set; } = new();
        public List<PetHealthOverviewMedicalRecordResponse> MedicalRecords { get; set; } = new();
        public List<PetHealthOverviewExaminationResponse> Examinations { get; set; } = new();
        public List<PetHealthOverviewPrescriptionResponse> Prescriptions { get; set; } = new();
        public List<PetHealthOverviewAppointmentResponse> Appointments { get; set; } = new();
        public PetHealthOverviewAccessResponse Access { get; set; } = null!;
    }
}
