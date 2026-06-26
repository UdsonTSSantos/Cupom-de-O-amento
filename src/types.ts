/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ItemOrcamento {
  id: string;
  descricao: string;
  qtd: number;
  precoUnitario: number;
}

export interface OficinaConfig {
  nome: string;
  especialidade: string;
  endereco: string;
  telefone: string;
  website: string;
}

export interface Orcamento {
  id: string; // ID único completo (ex: "2023-08542")
  clienteNome: string;
  clienteFone: string;
  dataEmissao: string; // formato YYYY-MM-DD
  vendedor: string;
  validadeDias: number;
  observacoes: string;
  itens: ItemOrcamento[];
  oficina: OficinaConfig;
}

export type ViewMode = 'LIST' | 'CREATE' | 'EDIT' | 'PREVIEW' | 'USERS_MANAGE';

export interface Usuario {
  email: string;
  senha: string;
  nome: string;
  isAdmin: boolean;
}

