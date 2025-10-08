import Link from "next/link";
import { Country } from "@/types/country";

interface CountryCardProps {
  country: Country;
}

export default function CountryCard({ country }: CountryCardProps) {
  const code = country.cca3 ?? country.name.common;

  return (
    <Link href={`/country/${encodeURIComponent(code)}`}>
      <div className="bg-white shadow rounded-lg p-4 hover:shadow-lg transition cursor-pointer">
        <img
          src={country.flags.svg ?? country.flags.png ?? ""}
          alt={country.name.common}
          className="w-full h-40 object-cover rounded"
        />
        <h2 className="text-gray-700 text-lg font-semibold mt-3">
          {country.name.common}
        </h2>
        <p className="text-sm text-gray-600">Region: {country.region}</p>
        <p className="text-sm text-gray-600">
          Population: {country.population.toLocaleString()}
        </p>
      </div>
    </Link>
  );
}
