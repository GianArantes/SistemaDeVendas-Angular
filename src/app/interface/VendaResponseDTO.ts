import { Transportadora } from './Transportadora';

export interface VendaItemResponseDTO {
  id: string;
  produtoId: string;
  quantidade: number;
  descontoPercentual: number;
  precoUnitario: number;
  valorBruto: number;
  valorLiquido: number;
  valorIpi: number;
  valorSt: number;
  custoUnitarioCliente: number;
}

export interface VendaResponseDTO {
  id: string;
  vendedorId: string;
  clienteCnpj: string;
  tabelaPrecoId: string;
  frete: 'CIF' | 'RETIRA' | 'FOB';
  transportadora?: Transportadora;
  itens: VendaItemResponseDTO[];
  valorProdutos: number;
  valorIpi: number;
  valorSt: number;
  valorGeral: number;
}
