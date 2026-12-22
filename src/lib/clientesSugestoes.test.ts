/// <reference types="bun" />
import { describe, expect, it } from "bun:test";
import { buscaCliente, nomesClientesUnicos } from "./clientesSugestoes";

describe("sugestões de clientes", () => {
  it("não repete clientes de diferentes vendas e ignora nomes vazios", () => {
    expect(nomesClientesUnicos([
      { cliente_nome: " Ana Maria " }, { cliente_nome: "ana maria" },
      { cliente_nome: null }, { cliente_nome: " " }, { cliente_nome: "João" },
    ])).toEqual(["Ana Maria", "João"]);
  });
  it("busca o texto digitado sem tratar porcentagem e sublinhado como curingas", () => {
    expect(buscaCliente(" Ana ")).toBe("%Ana%");
    expect(buscaCliente("A_50%\\")).toBe("%A\\_50\\%\\\\%");
  });
});