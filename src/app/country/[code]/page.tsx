import Image from "next/image";
import Link from "next/link";
import { Country } from "@/types/country";

const isCountry = (c: unknown): c is Country => {
  if (typeof c !== "object" || c === null) return false;
  const obj = c as Record<string, unknown>;
  if (typeof obj.name !== "object" || obj.name === null) return false;
  const name = obj.name as Record<string, unknown>;
  if (typeof name.common !== "string") return false;
  if (typeof obj.region !== "string") return false;
  if (typeof obj.population !== "number") return false;
  if (typeof obj.flags !== "object" || obj.flags === null) return false;
  const flags = obj.flags as Record<string, unknown>;
  if (typeof (flags.svg ?? flags.png) !== "string") return false;
  return true;
};

async function getCountryByCode(code: string): Promise<Country | null> {
  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;

    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const candidate = data[0];
    if (!isCountry(candidate)) return null;
    return candidate;
  } catch (err) {
    console.error("Error fetching country by code:", err);
    return null;
  }
}

export default async function CountryDetail(props: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await props.params;
  const country = await getCountryByCode(code);

  if (!country) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Negara tidak ditemukan.</p>
      </main>
    );
  }

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((c) => `${c.name}${c.symbol ? ` (${c.symbol})` : ""}`)
        .join(", ")
    : "-";

  const languages = country.languages
    ? Object.values(country.languages).join(", ")
    : "-";

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="relative w-full h-60 mb-6">
          <Image
            src={country.flags.svg ?? country.flags.png ?? ""}
            alt={country.name.common}
            fill
            className="object-cover rounded"
            sizes="(max-width: 768px) 100vw, 700px"
            priority
          />
        </div>

        <h1 className="text-gray-700 text-3xl font-bold mb-2">
          {country.name.official}
        </h1>
        <p className="text-gray-600 mb-4">
          <strong>Common Name:</strong> {country.name.common}
        </p>

        <div className="grid grid-cols-2 gap-y-2 text-gray-700">
          <p>
            <strong>Capital:</strong> {country.capital?.[0] ?? "-"}
          </p>
          <p>
            <strong>Region:</strong> {country.region}
          </p>
          <p>
            <strong>Subregion:</strong> {country.subregion ?? "-"}
          </p>
          <p>
            <strong>Population:</strong>{" "}
            {country.population.toLocaleString("en-US")}
          </p>
          <p>
            <strong>Languages:</strong> {languages}
          </p>
          <p>
            <strong>Currencies:</strong> {currencies}
          </p>
          <p>
            <strong>Timezones:</strong> {country.timezones?.join(", ") ?? "-"}
          </p>
        </div>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            ← Kembali
          </Link>
        </div>
      </div>
    </main>
  );
}
