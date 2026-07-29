import { DEPARTMENT_TYPES, type DepartmentType } from "../types/product";
import styles from "./DepartmentFilter.module.css";

interface DepartmentFilterProps {
  value: DepartmentType | undefined;
  onChange: (value: DepartmentType | undefined) => void;
}

export function DepartmentFilter({ value, onChange }: DepartmentFilterProps) {
  return (
    <select
      className={styles.select}
      aria-label="Filter by department"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value ? (e.target.value as DepartmentType) : undefined)}
    >
      <option value="">All departments</option>
      {DEPARTMENT_TYPES.map((department) => (
        <option key={department} value={department}>
          {department}
        </option>
      ))}
    </select>
  );
}
