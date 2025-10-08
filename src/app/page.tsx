"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import CountryCard from "@/components/CountryCard";
import { Country } from "@/types/country";

export default function Home() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchCountries("all", controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isCountry = (c: unknown): c is Country => {
    if (typeof c !== "object" || c === null) return false;
    const obj = c as Record<string, unknown>;
    if (typeof obj.name !== "object" || obj.name === null) return false;
    const name = obj.name as Record<string, unknown>;
    if (typeof name.common !== "string") return false;
    if (typeof obj.region !== "string") return false;
    if (typeof obj.population !== "number") return false;
    if (typeof obj.cca3 !== "string") return false;
    if (typeof obj.flags !== "object" || obj.flags === null) return false;
    const flags = obj.flags as Record<string, unknown>;
    if (typeof (flags.svg ?? flags.png) !== "string") return false;
    return true;
  };

  const fetchCountries = async (
    endpoint: string,
    signal?: AbortSignal
  ): Promise<void> => {
    setLoading(true);
    setError("");
    setCountries([]);

    try {
      const baseUrl = "https://restcountries.com/v3.1";
      const fields = "cca3,name,flags,region,population";
      const url =
        endpoint === "all"
          ? `${baseUrl}/all?fields=${fields}`
          : `${baseUrl}/name/${encodeURIComponent(endpoint)}?fields=${fields}`;

      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error(`Fetch error: ${response.status}`);

      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("Unexpected API response");

      const valid = data.filter(isCountry);
      setCountries(valid);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      console.error("Fetch error:", err);
      setError("Failed to load country data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string): void => {
    setSearchQuery(query);
    if (query.trim() === "") {
      fetchCountries("all");
    } else {
      fetchCountries(query);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />
      <section className="container mx-auto px-4 pb-10">
        <SearchBar onSearch={handleSearch} />

        {loading && (
          <p className="text-center text-gray-600 mt-6">Loading data...</p>
        )}

        {error && <p className="text-center text-red-500 mt-6">{error}</p>}

        {!loading && !error && countries.length > 0 && (
          <>
            <p className="text-center text-gray-500 mt-4">
              Total country: {countries.length}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
              {countries.map((country) => (
                <CountryCard
                  key={country.cca3 ?? country.name.common}
                  country={country}
                />
              ))}
            </div>
          </>
        )}

        {!loading && !error && countries.length === 0 && (
          <p className="text-center text-gray-600 mt-6">No countries found.</p>
        )}
      </section>
    </main>
  );
}
