import { Landing } from "./landing";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Landing
    durabilityRating={process.env.REFILL_DURABILITY_RATING}
    contact={{ phone: process.env.REFILL_PRIORITY_PHONE, email: process.env.REFILL_PRIORITY_EMAIL }}
    locations={[
      process.env.REFILL_LOCATION_1,
      process.env.REFILL_LOCATION_2,
      process.env.REFILL_LOCATION_3,
      process.env.REFILL_LOCATION_4,
    ]}
    socials={{
      Instagram: process.env.REFILL_INSTAGRAM,
      LinkedIn: process.env.REFILL_LINKEDIN,
    }}
  />;
}
