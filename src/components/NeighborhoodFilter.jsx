export default function NeighborhoodFilter({
  neighborhoods,
  selectedNeighborhood,
  onChange,
}) {
  return (
    <div className="neighborhood-filter">
      <label htmlFor="neighborhood-select">
        Neighborhood
      </label>

      <select
        id="neighborhood-select"
        value={selectedNeighborhood}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All neighborhoods</option>

        {neighborhoods.map((neighborhood) => (
          <option key={neighborhood} value={neighborhood}>
            {neighborhood}
          </option>
        ))}
      </select>
    </div>
  );
}