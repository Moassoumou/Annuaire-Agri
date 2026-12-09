import { PAYS } from "@/lib/constants";

const zones = ["Afrique", "Europe", "Autre"] as const;

export function PaysOptions() {
  return (
    <>
      {zones.map((z) => (
        <optgroup key={z} label={z}>
          {PAYS.filter((p) => p.zone === z).map((p) => (
            <option key={p.value} value={p.value}>{p.flag} {p.label}</option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
