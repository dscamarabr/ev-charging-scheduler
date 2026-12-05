import { useEffect, useState } from "react";
import { registrarDialogo } from "../lib/dialogos.js";

// Renderiza o diálogo de confirmação/aviso do app (ver lib/dialogos.js).
// Fica acima do modal de horário da Nova Reserva (z-index maior).
export default function DialogoHost() {
  const [dialogo, setDialogo] = useState(null);

  useEffect(() => {
    registrarDialogo(setDialogo);
    return () => registrarDialogo(null);
  }, []);

  if (!dialogo) return null;

  function fechar(resultado) {
    dialogo.resolve(dialogo.tipo === "confirmar" ? resultado : undefined);
    setDialogo(null);
  }

  return (
    <div className="modal-overlay modal-overlay--topo" onClick={() => fechar(false)}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={dialogo.titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginBottom: 8 }}>{dialogo.titulo}</h2>
        <p style={{ margin: "0 0 20px" }}>{dialogo.mensagem}</p>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          {dialogo.tipo === "confirmar" ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => fechar(false)}>
                Voltar
              </button>
              <button
                type="button"
                autoFocus
                className={`btn ${dialogo.perigo ? "btn-danger" : "btn-primary"}`}
                onClick={() => fechar(true)}
              >
                {dialogo.confirmarTexto}
              </button>
            </>
          ) : (
            <button type="button" autoFocus className="btn btn-primary" onClick={() => fechar()}>
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
