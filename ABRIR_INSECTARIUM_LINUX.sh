#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "ERRO: Python 3 nao foi encontrado."
  read -r -p "Pressione Enter para fechar..."
  exit 1
fi
echo "INSECTARIUM: iniciando no navegador..."
echo "Mantenha esta janela aberta enquanto estiver usando o programa."
echo "Para encerrar, pressione Ctrl+C nesta janela."
python3 servidor_local.py
