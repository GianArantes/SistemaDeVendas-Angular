import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VendaService } from '../../../services/venda-service';
import { VendaResponseDTO } from '../../../interface/VendaResponseDTO';

@Component({
  selector: 'app-venda-comp',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './venda-comp.html',
  styleUrls: ['./venda-comp.css'],
})
export class VendaComp implements OnInit {
  vendas = signal<VendaResponseDTO[]>([]);
  vendasFiltradas = signal<VendaResponseDTO[]>([]);
  searchTerm = signal('');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private vendaService: VendaService) {}

  ngOnInit(): void {
    this.carregarVendas();
  }

  carregarVendas(): void {
    this.isLoading.set(true);
    this.vendaService.listVendas().subscribe({
      next: (dados) => {
        this.vendas.set(dados);
        this.vendasFiltradas.set(dados);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erro ao carregar vendas:', err);
        this.errorMessage.set('Erro ao carregar vendas.');
        this.isLoading.set(false);
      }
    });
  }

  search(e: Event): void {
    const target = e.target as HTMLInputElement;
    const value = target.value.toLowerCase();
    this.searchTerm.set(value);

    const filtrados = this.vendas().filter((venda) => {
      return (
        venda.clienteCnpj.toLowerCase().includes(value) ||
        venda.id.toLowerCase().includes(value) ||
        venda.tabelaPrecoId.toLowerCase().includes(value) ||
        venda.frete.toLowerCase().includes(value)
      );
    });

    this.vendasFiltradas.set(filtrados);
  }

  excluirVenda(id: string): void {
    if (!confirm('Deseja realmente excluir esta venda?')) {
      return;
    }

    this.vendaService.deleteVenda(id).subscribe({
      next: () => {
        this.carregarVendas();
      },
      error: (err) => {
        console.error('Erro ao excluir venda:', err);
        this.errorMessage.set('Erro ao excluir a venda.');
      }
    });
  }
}
