import React from 'react';

const REGEX_SPLIT_TAG_CIENTE = /(\[\s*RECEBIDO\s*(?:\/|E)\s*(?:ADMIN|ADM|COMANDO)\s+CIENTE\s*\])/gi;
const REGEX_TEST_TAG_CIENTE = /^\[\s*RECEBIDO\s*(?:\/|E)\s*(?:ADMIN|ADM|COMANDO)\s+CIENTE\s*\]$/i;

interface ObservacaoTextoProps {
  texto?: string | null;
  className?: string;
}

export function ObservacaoTexto({ texto, className }: ObservacaoTextoProps) {
  const valor = String(texto ?? '');
  if (!valor) return null;

  const partes = valor.split(REGEX_SPLIT_TAG_CIENTE);
  return (
    <span className={className}>
      {partes.map((parte, idx) =>
        REGEX_TEST_TAG_CIENTE.test(parte) ? (
          <strong key={idx} className="font-bold text-[#a62626]">
            {parte}
          </strong>
        ) : (
          <React.Fragment key={idx}>{parte}</React.Fragment>
        )
      )}
    </span>
  );
}
