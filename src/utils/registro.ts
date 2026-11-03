// lê um campo de um registro qualquer vindo da API (usado pelas telas genéricas de CRUD)
export function lerCampo(registro: object, nome: string): unknown {
  return (registro as Record<string, unknown>)[nome]
}
