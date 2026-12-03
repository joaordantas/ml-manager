import { useEffect } from "react";

// Aviso que some sozinho depois de alguns segundos, com um botão "Desfazer".
// role="status" faz o leitor de tela anunciar a mensagem.
export default function UndoToast({ message, onUndo, onClose, duration = 10000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    // A função retornada roda quando o aviso some: cancela o timer pendente.
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="toast" role="status">
      <span>{message}</span>
      <button className="btn" onClick={onUndo} type="button">
        Desfazer
      </button>
      <button aria-label="Fechar aviso" className="icon-btn" onClick={onClose} type="button">
        ×
      </button>
    </div>
  );
}
