export interface EnderecoModel {
  id?: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface ClienteModel {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  ie: string;
  dataFundacao: string;
  email: string;
  telefone: string;
  status: 'ATIVO' | 'INATIVO';
  enderecoRegistro: EnderecoModel;
  enderecoEntrega: EnderecoModel;
  enderecoCobranca: EnderecoModel;
}
