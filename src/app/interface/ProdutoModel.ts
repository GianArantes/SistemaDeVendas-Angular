import { Categoria } from './Categoria';
import { Ncm } from './Ncm';
import { ProdutoLitragem } from './ProdutoLitragem';

export interface ProdutoModel {
  id: string;
  refNf: string;
  nome: string;
  ipi: number;
  peso: number;
  qtdPorEmbalagem: number;
  ncm: Ncm;
  categoria: Categoria;
  litragem: ProdutoLitragem;
}
