import { Orcamento, OficinaConfig } from './types';

export const DEFAULT_OFICINA: OficinaConfig = {
  nome: "Mecânica Pro",
  especialidade: "Oficina Especializada",
  endereco: "Av. das Oficinas, 1024 - São Paulo, SP",
  telefone: "(11) 3344-5566",
  website: "www.mecanicapro.com.br"
};

export const INITIAL_ORCAMENTOS: Orcamento[] = [
  {
    id: "2023-08542",
    clienteNome: "João da Silva",
    clienteFone: "(11) 99999-9999",
    dataEmissao: "2023-10-27",
    vendedor: "Carlos Alberto",
    validadeDias: 5,
    observacoes: "OBRIGADO PELA PREFERÊNCIA!",
    oficina: { ...DEFAULT_OFICINA },
    itens: [
      {
        id: "item-1",
        descricao: "KIT DE EMBREAGEM LUK - GM ONIX 1.4",
        qtd: 1,
        precoUnitario: 850.00
      },
      {
        id: "item-2",
        descricao: "MÃO DE OBRA - SUBSTITUIÇÃO",
        qtd: 1,
        precoUnitario: 450.00
      },
      {
        id: "item-3",
        descricao: "ÓLEO PARA CÂMBIO 75W80 (LITRO)",
        qtd: 2,
        precoUnitario: 65.00
      }
    ]
  },
  {
    id: "2026-06012",
    clienteNome: "Maria Socorro Oliveira",
    clienteFone: "(11) 98888-7777",
    dataEmissao: "2026-06-18",
    vendedor: "Marcos Lima",
    validadeDias: 10,
    observacoes: "ORÇAMENTO VÁLIDO APENAS COM APRESENTAÇÃO DESTE CUPOM.",
    oficina: { ...DEFAULT_OFICINA },
    itens: [
      {
        id: "item-4",
        descricao: "PAR DE DISCO DE FREIO VENTILADO",
        qtd: 1,
        precoUnitario: 340.00
      },
      {
        id: "item-5",
        descricao: "PASTILHA DE FREIO BOSCH",
        qtd: 1,
        precoUnitario: 145.00
      },
      {
        id: "item-6",
        descricao: "MÃO DE OBRA - SISTEMA DE FREIO",
        qtd: 2,
        precoUnitario: 120.00
      }
    ]
  },
  {
    id: "2026-06015",
    clienteNome: "Roberto Albuquerque",
    clienteFone: "(21) 97777-6666",
    dataEmissao: "2026-06-19",
    vendedor: "Carlos Alberto",
    validadeDias: 5,
    observacoes: "PARCELAMENTO EM ATÉ 10X SEM JUROS NO CARTÃO.",
    oficina: { ...DEFAULT_OFICINA },
    itens: [
      {
        id: "item-7",
        descricao: "PNEU PIRELLI CINTURATO P7 205/55R16",
        qtd: 4,
        precoUnitario: 499.90
      },
      {
        id: "item-8",
        descricao: "ALINHAMENTO E BALANCEAMENTO 3D",
        qtd: 1,
        precoUnitario: 180.00
      }
    ]
  }
];

// Utilitários de formatação auxiliares
export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

export function formatDateToBR(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function generateRandomId(): string {
  const year = new Date().getFullYear();
  const randNum = Math.floor(10000 + Math.random() * 90000);
  return `${year}-${randNum}`;
}
