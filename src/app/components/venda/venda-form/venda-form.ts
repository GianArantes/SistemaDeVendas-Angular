import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProdutoService } from '../../../services/produto-service';
import { VendaService } from '../../../services/venda-service';
import { ClienteService } from '../../../services/cliente-service';
import { ProdutoModel } from '../../../interface/ProdutoModel';
import { Cliente } from '../../../interface/Cliente';
import { ClienteModel } from '../../../interface/ClienteModel';
import { TabelaPreco } from '../../../interface/TabelaPreco';
import { VendaRequestDTO, VendaItemRequestDTO } from '../../../interface/VendaRequestDTO';
import { ProdutoPrecoResponse } from '../../../interface/ProdutoPrecoResponse';

@Component({
  selector: 'app-venda-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './venda-form.html',
  styleUrls: ['./venda-form.css'],
})
export class VendaForm implements OnInit {
  vendaForm!: FormGroup;
  quickClienteForm!: FormGroup;
  produtos: ProdutoModel[] = [];
  tabelasPreco: TabelaPreco[] = [];
  clienteEncontrado: Cliente | ClienteModel | null = null;
  currentVendaId: string | null = null;
  isEditMode = false;

  showClienteModal = signal(false);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  precoUnitario = signal(0);
  valorBruto = signal(0);
  valorLiquido = signal(0);
  valorIpi = signal(0);
  valorSt = signal(0);
  custoUnitarioCliente = signal(0);
  stPercentual = 0;
  showTransportadoraFields = signal(false);

  constructor(
    private produtoService: ProdutoService,
    private vendaService: VendaService,
    private clienteService: ClienteService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.buildForms();
    this.loadProdutos();
    this.loadTabelaPreco();
    this.onFormChanges();
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadVenda(id);
      }
    });
  }

  private buildForms(): void {
    this.vendaForm = new FormGroup({
      vendedorId: new FormControl('00000000-0000-0000-0000-000000000000', [Validators.required]),
      clienteCnpj: new FormControl('', [Validators.required, Validators.minLength(14), Validators.maxLength(14)]),
      tabelaPrecoId: new FormControl('', [Validators.required]),
      produtoId: new FormControl('', [Validators.required]),
      quantidade: new FormControl(1, [Validators.required, Validators.min(1)]),
      descontoPercentual: new FormControl(0, [Validators.min(0), Validators.max(100)]),
      frete: new FormControl<'CIF' | 'RETIRA' | 'FOB'>('CIF', [Validators.required]),
      transportadoraNome: new FormControl(''),
      transportadoraCnpj: new FormControl(''),
      transportadoraPlaca: new FormControl(''),
    });

    this.quickClienteForm = new FormGroup({
      razaoSocial: new FormControl('', [Validators.required]),
      nomeFantasia: new FormControl('', [Validators.required]),
      cnpj: new FormControl('', [Validators.required, Validators.minLength(14), Validators.maxLength(14)]),
      ie: new FormControl('', [Validators.required]),
      endereco: new FormControl('', [Validators.required]),
      abertura: new FormControl(new Date().toISOString().split('T')[0], [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      telefone: new FormControl('', [Validators.required]),
    });
  }

  private loadProdutos(): void {
    this.produtoService.listarProdutos().subscribe({
      next: (produtos) => {
        this.produtos = produtos;
      },
      error: () => {
        this.errorMessage.set('Erro ao carregar produtos.');
      }
    });
  }

  private loadTabelaPreco(): void {
    this.vendaService.listarTabelasPreco().subscribe({
      next: (tabelas) => {
        this.tabelasPreco = tabelas;
      },
      error: () => {
        this.tabelasPreco = [
          { id: 'DEFAULT_A', nomeTabela: 'Tabela A', dataCriacao: new Date().toISOString(), status: 'ATIVO' },
          { id: 'DEFAULT_B', nomeTabela: 'Tabela B', dataCriacao: new Date().toISOString(), status: 'ATIVO' },
        ];
      }
    });
  }

  private onFormChanges(): void {
    this.vendaForm.get('produtoId')?.valueChanges.subscribe(() => this.onProdutoOuTabelaChanged());
    this.vendaForm.get('tabelaPrecoId')?.valueChanges.subscribe(() => this.onProdutoOuTabelaChanged());
    this.vendaForm.get('quantidade')?.valueChanges.subscribe(() => this.calcularTotais());
    this.vendaForm.get('descontoPercentual')?.valueChanges.subscribe(() => this.calcularTotais());
    this.vendaForm.get('frete')?.valueChanges.subscribe((value) => this.onFreteChanged(value));
    this.onFreteChanged(this.vendaForm.get('frete')?.value);
  }

  private onProdutoOuTabelaChanged(): void {
    const produtoId = this.vendaForm.get('produtoId')?.value;
    const tabelaPrecoId = this.vendaForm.get('tabelaPrecoId')?.value;

    if (produtoId && tabelaPrecoId) {
      this.isLoading.set(true);
      this.vendaService.getPrecoProduto(produtoId, tabelaPrecoId).subscribe({
        next: (preco) => {
          this.precoUnitario.set(preco.precoUnitario);
          this.stPercentual = preco.stPercentual;
          this.errorMessage.set(null);
          this.calcularTotais();
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.precoUnitario.set(0);
          this.errorMessage.set('Falha ao buscar preço do produto para esta tabela.');
        }
      });
    } else {
      this.precoUnitario.set(0);
      this.stPercentual = 0;
      this.calcularTotais();
    }
  }

  private onFreteChanged(value: string): void {
    const isFob = value === 'FOB';
    this.showTransportadoraFields.set(isFob);
    this.setTransportadoraValidators(isFob);
  }

  private loadVenda(id: string): void {
    this.isLoading.set(true);
    this.vendaService.getVenda(id).subscribe({
      next: (venda) => {
        this.currentVendaId = id;
        this.isEditMode = true;

        const item = venda.itens.length ? venda.itens[0] : null;
        this.vendaForm.patchValue({
          vendedorId: venda.vendedorId,
          clienteCnpj: venda.clienteCnpj,
          tabelaPrecoId: venda.tabelaPrecoId,
          produtoId: item?.produtoId ?? '',
          quantidade: item?.quantidade ?? 1,
          descontoPercentual: item?.descontoPercentual ?? 0,
          frete: venda.frete,
          transportadoraNome: venda.transportadora?.nome ?? '',
          transportadoraCnpj: venda.transportadora?.cnpj ?? '',
          transportadoraPlaca: venda.transportadora?.placa ?? '',
        });

        this.onFreteChanged(venda.frete);
        this.errorMessage.set(null);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Erro ao carregar os dados da venda.');
      }
    });
  }

  private setTransportadoraValidators(enabled: boolean): void {
    const validators = enabled ? [Validators.required] : [];
    ['transportadoraNome', 'transportadoraCnpj', 'transportadoraPlaca'].forEach((field) => {
      const control = this.vendaForm.get(field);
      if (!control) {
        return;
      }
      control.setValidators(validators);
      control.updateValueAndValidity();
      if (!enabled) {
        control.reset('');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/vendas']);
  }

  private calcularTotais(): void {
    const quantidade = Number(this.vendaForm.get('quantidade')?.value) || 0;
    const desconto = Number(this.vendaForm.get('descontoPercentual')?.value) || 0;
    const preco = this.precoUnitario();
    const produto = this.produtos.find((item) => item.id === this.vendaForm.get('produtoId')?.value);

    const bruto = preco * quantidade;
    const liquido = bruto * (1 - desconto / 100);
    const ipi = liquido * ((produto?.ipi ?? 0) / 100);
    const st = liquido * (this.stPercentual / 100);
    const custoUnitario = produto?.qtdPorEmbalagem
      ? (liquido + ipi + st) / produto.qtdPorEmbalagem
      : 0;

    this.valorBruto.set(bruto);
    this.valorLiquido.set(liquido);
    this.valorIpi.set(ipi);
    this.valorSt.set(st);
    this.custoUnitarioCliente.set(custoUnitario);
  }

  searchCliente(): void {
    this.errorMessage.set(null);
    const cnpj = this.vendaForm.get('clienteCnpj')?.value;
    if (!cnpj || cnpj.toString().length < 14) {
      this.errorMessage.set('Digite um CNPJ válido com 14 dígitos.');
      return;
    }

    this.isLoading.set(true);
    this.vendaService.buscarClientePorCnpj(cnpj).subscribe({
      next: (cliente) => {
        this.clienteEncontrado = cliente;
        this.showClienteModal.set(false);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 404 && err.error?.code === 'CLIENT_NOT_FOUND') {
          this.showClienteModal.set(true);
          return;
        }
        this.errorMessage.set('Cliente não encontrado.');
      }
    });
  }

  criarClienteRapido(): void {
    if (!this.quickClienteForm.valid) {
      this.quickClienteForm.markAllAsTouched();
      return;
    }

    const clienteRapido: Cliente = {
      id: '',
      razaoSocial: this.quickClienteForm.get('razaoSocial')?.value,
      nomeFantasia: this.quickClienteForm.get('nomeFantasia')?.value,
      cnpj: this.quickClienteForm.get('cnpj')?.value,
      ie: this.quickClienteForm.get('ie')?.value,
      abertura: this.quickClienteForm.get('abertura')?.value,
      endereco: this.quickClienteForm.get('endereco')?.value,
      email: this.quickClienteForm.get('email')?.value,
      telefone: this.quickClienteForm.get('telefone')?.value,
      status: 'ATIVO',
    };

    this.clienteService.addCliente(clienteRapido).subscribe({
      next: (cliente) => {
        this.clienteEncontrado = cliente;
        this.showClienteModal.set(false);
        this.vendaForm.get('clienteCnpj')?.setValue(cliente.cnpj);
      },
      error: () => {
        this.errorMessage.set('Erro ao cadastrar cliente rápido.');
      }
    });
  }

  submitVenda(): void {
    if (!this.vendaForm.valid) {
      this.vendaForm.markAllAsTouched();
      this.errorMessage.set('Corrija os campos obrigatórios antes de salvar.');
      return;
    }

    const frete = this.vendaForm.get('frete')?.value as 'CIF' | 'RETIRA' | 'FOB';
    const itens: VendaItemRequestDTO[] = [{
      produtoId: this.vendaForm.get('produtoId')?.value,
      quantidade: Number(this.vendaForm.get('quantidade')?.value),
      descontoPercentual: Number(this.vendaForm.get('descontoPercentual')?.value),
    }];

    const venda: VendaRequestDTO = {
      vendedorId: this.vendaForm.get('vendedorId')?.value,
      clienteCnpj: this.vendaForm.get('clienteCnpj')?.value,
      tabelaPrecoId: this.vendaForm.get('tabelaPrecoId')?.value,
      frete,
      transportadora: frete === 'FOB' ? {
        nome: this.vendaForm.get('transportadoraNome')?.value,
        cnpj: this.vendaForm.get('transportadoraCnpj')?.value,
        placa: this.vendaForm.get('transportadoraPlaca')?.value,
      } : undefined,
      itens,
    };

    this.isLoading.set(true);
    const request$ = this.currentVendaId
      ? this.vendaService.atualizarVenda(this.currentVendaId, venda)
      : this.vendaService.criarVenda(venda);

    request$.subscribe({
      next: () => {
        this.isLoading.set(false);
        if (this.currentVendaId) {
          alert('Venda atualizada com sucesso.');
        } else {
          alert('Venda registrada com sucesso.');
        }
        this.router.navigate(['/vendas']);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Erro ao salvar a venda.');
      }
    });
  }
}
