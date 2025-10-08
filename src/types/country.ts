export interface Country {
  cca3?: string;
  name: {
    common: string;
    official: string;
  };
  flags: {
    svg?: string;
    png?: string;
  };
  population: number;
  capital?: string[];
  region: string;
  subregion?: string;
  currencies?: Record<string, { name: string; symbol?: string }>;
  languages?: Record<string, string>;
  timezones?: string[];
}
