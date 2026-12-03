// Classes de cor por status. Fica fora do StatusBadge.jsx porque o
// "fast refresh" do Vite só funciona em arquivos que exportam apenas componentes.
export const statusBadgeClass = {
  Lucrativo: "status--ok",
  "Margem baixa": "status--warn",
  Prejuízo: "status--bad",
};

// Classe para pintar um número (lucro, margem) de acordo com o status.
export function valueClass(status) {
  if (status === "Prejuízo") return "value--bad";
  if (status === "Margem baixa") return "value--warn";
  return "value--ok";
}
