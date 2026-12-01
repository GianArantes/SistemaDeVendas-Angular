import { Transportadora } from './Transportadora';

export interface VendaItemRequestDTO {
  produtoId: string;
  quantidade: number;
  descontoPercentual: number;
}

export interface VendaRequestDTO {
  vendedorId: string;
  clienteCnpj: string;
  tabelaPrecoId: string;
  frete: 'CIF' | 'RETIRA' | 'FOB';
  transportadora?: Transportadora;
  itens: VendaItemRequestDTO[];
}
