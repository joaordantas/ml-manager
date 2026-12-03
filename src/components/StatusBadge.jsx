import { statusBadgeClass } from "./statusStyles";

// Cor do status vem sempre acompanhada do texto, para quem não distingue cores.
export default function StatusBadge({ status }) {
  return <span className={`status ${statusBadgeClass[status] ?? ""}`}>{status}</span>;
}
