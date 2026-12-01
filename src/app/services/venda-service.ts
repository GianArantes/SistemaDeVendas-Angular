import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClienteModel } from '../interface/ClienteModel';
import { TabelaPreco } from '../interface/TabelaPreco';
import { VendaRequestDTO } from '../interface/VendaRequestDTO';
import { VendaResponseDTO } from '../interface/VendaResponseDTO';
import { ProdutoPrecoResponse } from '../interface/ProdutoPrecoResponse';

@Injectable({
  providedIn: 'root',
})
export class VendaService {
  private baseApiUrl = environment.baseApiUrl;
  private apiUrl = `${this.baseApiUrl}/vendas`;

  constructor(private http: HttpClient) {}

  criarVenda(venda: VendaRequestDTO): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}`, venda);
  }

  buscarClientePorCnpj(cnpj: string): Observable<ClienteModel> {
    return this.http.get<ClienteModel>(`${this.apiUrl}/cliente/cnpj/${encodeURIComponent(cnpj)}`);
  }

  getPrecoProduto(produtoId: string, tabelaPrecoId: string): Observable<ProdutoPrecoResponse> {
    const params = new HttpParams()
      .set('produtoId', produtoId)
      .set('tabelaPrecoId', tabelaPrecoId);
    return this.http.get<ProdutoPrecoResponse>(`${this.apiUrl}/preco`, { params });
  }

  listarTabelasPreco(): Observable<TabelaPreco[]> {
    return this.http.get<TabelaPreco[]>(`${this.apiUrl}/tabelas`);
  }

  listVendas(): Observable<VendaResponseDTO[]> {
    return this.http.get<VendaResponseDTO[]>(`${this.apiUrl}/listar`);
  }

  getVenda(id: string): Observable<VendaResponseDTO> {
    return this.http.get<VendaResponseDTO>(`${this.apiUrl}/${id}`);
  }

  atualizarVenda(id: string, venda: VendaRequestDTO): Observable<VendaResponseDTO> {
    return this.http.put<VendaResponseDTO>(`${this.apiUrl}/${id}`, venda);
  }

  deleteVenda(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
