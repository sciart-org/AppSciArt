import EmptyState from "./EmptyState";
import styles from "./Table.module.css";

export default function Table({
  columns,
  data,
  emptyMessage = "No data found.",
}) {
  if (data?.length === 0) return <EmptyState>{emptyMessage}</EmptyState>;

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.map((row, i) => (
            <tr key={row.id ?? i}>
              {columns.map((col) => (
                <td key={col.key} style={{ width: col.width }}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
