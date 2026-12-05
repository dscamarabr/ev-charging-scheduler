// Substitui window.confirm/alert (cujo título fixo, "<site> diz:", não dá pra
// mudar) por diálogos do próprio app. O <DialogoHost /> (montado uma vez em
// App.jsx) registra aqui a função que abre o modal; as telas só chamam
// `await confirmar(...)` / `await avisar(...)`, igual ao confirm()/alert().

let abrir = null;

export function registrarDialogo(fn) {
  abrir = fn;
}

// Resolve true/false. `perigo` pinta o botão de confirmar em vermelho
// (ações destrutivas: cancelar, excluir, remover).
export function confirmar(mensagem, { titulo = "Confirmar", confirmarTexto = "Confirmar", perigo = false } = {}) {
  return new Promise((resolve) => {
    if (!abrir) {
      resolve(window.confirm(mensagem));
      return;
    }
    abrir({ tipo: "confirmar", titulo, mensagem, confirmarTexto, perigo, resolve });
  });
}

// Resolve quando a pessoa fecha o aviso.
export function avisar(mensagem, { titulo = "Aviso" } = {}) {
  return new Promise((resolve) => {
    if (!abrir) {
      window.alert(mensagem);
      resolve();
      return;
    }
    abrir({ tipo: "avisar", titulo, mensagem, resolve });
  });
}
