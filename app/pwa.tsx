"use client";

import { useEffect } from "react";

export function RegisterPwa() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        console.warn("O aviso de falta de conexão do Clara está indisponível.");
      });
    }
  }, []);
  return null;
}

export function InstallHelp() {
  return (
    <details className="install-help">
      <summary>Como instalar no iPhone</summary>
      <ol>
        <li>Abra o Clara no Safari e toque em <strong>Compartilhar</strong>.</li>
        <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
        <li>Se aparecer, ative <strong>Abrir como App da Web</strong> e toque em <strong>Adicionar</strong>.</li>
        <li>Abra o ícone do Clara e entre com sua conta Google autorizada.</li>
      </ol>
    </details>
  );
}
