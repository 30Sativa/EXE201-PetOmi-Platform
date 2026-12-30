interface Breed {
  /** What the owner reads. */
  label: string
  /** What the API stores. */
  value: string
}

/** The choice for a breed that is not in the list; the owner types its name. */
export const OTHER_BREED = "Other"

const DOG_BREEDS: Breed[] = [
  { label: "Chưa rõ giống (Mixed Breed)", value: "Mixed Breed" },
  { label: "Chó ta (Mongrel)", value: "Mongrel" },
  { label: "Chó Alaska (Alaska Malamute)", value: "Alaska Malamute" },
  { label: "Chó Beagle (Beagle)", value: "Beagle" },
  { label: "Chó Corgi (Corgi)", value: "Corgi" },
  { label: "Chó lạp xưởng (Dachshund)", value: "Dachshund" },
  { label: "Chó tha mồi vàng (Golden Retriever)", value: "Golden Retriever" },
  { label: "Chó Husky (Husky)", value: "Husky" },
  { label: "Chó Labrador (Labrador)", value: "Labrador" },
  { label: "Chó Phốc Sóc (Pomeranian)", value: "Pomeranian" },
  { label: "Chó Poodle (Poodle)", value: "Poodle" },
  { label: "Chó Rottweiler (Rottweiler)", value: "Rottweiler" },
  { label: "Chó Shiba Inu (Shiba Inu)", value: "Shiba Inu" },
  { label: "Chó Chow Chow (Chow Chow)", value: "Chow Chow" },
  { label: "Chó Bulldog (Bulldog)", value: "Bulldog" },
  { label: "Chó Becgie Đức (German Shepherd)", value: "German Shepherd" },
  { label: "Chó Border Collie (Border Collie)", value: "Border Collie" },
  { label: "Chó Cavalier King Charles (Cavalier King Charles)", value: "Cavalier King Charles" },
  { label: "Khác", value: "Other" },
]

const CAT_BREEDS: Breed[] = [
  { label: "Chưa rõ giống (Mixed Breed)", value: "Mixed Breed" },
  { label: "Mèo ta (Mongrel)", value: "Mongrel" },
  { label: "Mèo Anh lông ngắn (British Shorthair)", value: "British Shorthair" },
  { label: "Mèo Ba Tư (Persian)", value: "Persian" },
  { label: "Mèo Xiêm (Siamese)", value: "Siamese" },
  { label: "Mèo Ragdoll (Ragdoll)", value: "Ragdoll" },
  { label: "Mèo Maine Coon (Maine Coon)", value: "Maine Coon" },
  { label: "Mèo Bengal (Bengal)", value: "Bengal" },
  { label: "Mèo tai cụp Scotland (Scottish Fold)", value: "Scottish Fold" },
  { label: "Mèo không lông Sphynx (Sphynx)", value: "Sphynx" },
  { label: "Mèo Nga xanh (Russian Blue)", value: "Russian Blue" },
  { label: "Mèo Abyssinian (Abyssinian)", value: "Abyssinian" },
  { label: "Mèo Thần Miến (Birman)", value: "Birman" },
  { label: "Mèo rừng Na Uy (Norwegian Forest)", value: "Norwegian Forest" },
  { label: "Khác", value: "Other" },
]

export const breedsOf = (species: string) => (species === "Cat" ? CAT_BREEDS : DOG_BREEDS)
