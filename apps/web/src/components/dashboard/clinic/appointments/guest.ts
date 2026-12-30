export interface Guest {
  ownerFullName: string
  ownerPhone: string
  ownerAddress: string
  petName: string
  petSpecies: string
  petBreed: string
  petGender: string
}

export const newGuest: Guest = {
  ownerFullName: "",
  ownerPhone: "",
  ownerAddress: "",
  petName: "",
  petSpecies: "Dog",
  petBreed: "",
  petGender: "Unknown",
}

export const isComplete = ({ ownerFullName, ownerPhone, petName }: Guest) =>
  [ownerFullName, ownerPhone, petName].every((value) => value.trim())

/** The guest as the API wants it: without blanks around the values, and nothing instead of an empty text. */
export const toRequest = (guest: Guest) => ({
  ownerFullName: guest.ownerFullName.trim(),
  ownerPhone: guest.ownerPhone.trim(),
  ownerAddress: guest.ownerAddress.trim() || null,
  petName: guest.petName.trim(),
  petSpecies: guest.petSpecies,
  petBreed: guest.petBreed.trim() || null,
  petGender: guest.petGender,
})
