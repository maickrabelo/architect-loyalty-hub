export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      aniversarios_pessoas: {
        Row: {
          created_at: string
          id: string
          nascimento: string
          pessoa: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nascimento: string
          pessoa: string
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nascimento?: string
          pessoa?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aniversarios_pessoas_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      banners_home: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          imagem_path: string | null
          imagem_url: string | null
          link: string | null
          ordem: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          imagem_path?: string | null
          imagem_url?: string | null
          link?: string | null
          ordem?: number
          titulo: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          imagem_path?: string | null
          imagem_url?: string | null
          link?: string | null
          ordem?: number
          titulo?: string
        }
        Relationships: []
      }
      banners_profissionais: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string
          id: string
          imagem_desktop_path: string
          imagem_mobile_path: string
          link: string | null
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by: string
          id?: string
          imagem_desktop_path: string
          imagem_mobile_path: string
          link?: string | null
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string
          id?: string
          imagem_desktop_path?: string
          imagem_mobile_path?: string
          link?: string | null
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      bloqueios_empresa: {
        Row: {
          acao: string
          created_at: string
          created_by: string | null
          empresa_id: string
          id: string
          justificativa: string
          origem: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          created_by?: string | null
          empresa_id: string
          id?: string
          justificativa: string
          origem?: string
        }
        Update: {
          acao?: string
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          id?: string
          justificativa?: string
          origem?: string
        }
        Relationships: [
          {
            foreignKeyName: "bloqueios_empresa_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      boletos: {
        Row: {
          codigo_barras: string | null
          codigo_estado: number | null
          created_at: string
          created_by: string | null
          empresa_id: string
          erro: string | null
          fatura_id: string
          id: string
          linha_digitavel: string | null
          numero: string | null
          pago_em: string | null
          qr_code: string | null
          status: string
          tipo: string
          updated_at: string
          url_imagem: string | null
          valor: number
          valor_pago: number
          vencimento: string
        }
        ComputedFields: never
        Insert: {
          codigo_barras?: string | null
          codigo_estado?: number | null
          created_at?: string
          created_by?: string | null
          empresa_id: string
          erro?: string | null
          fatura_id: string
          id?: string
          linha_digitavel?: string | null
          numero?: string | null
          pago_em?: string | null
          qr_code?: string | null
          status?: string
          tipo: string
          updated_at?: string
          url_imagem?: string | null
          valor: number
          valor_pago?: number
          vencimento: string
        }
        Update: {
          codigo_barras?: string | null
          codigo_estado?: number | null
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          erro?: string | null
          fatura_id?: string
          id?: string
          linha_digitavel?: string | null
          numero?: string | null
          pago_em?: string | null
          qr_code?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          url_imagem?: string | null
          valor?: number
          valor_pago?: number
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "boletos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boletos_fatura_id_fkey"
            columns: ["fatura_id"]
            isOneToOne: false
            referencedRelation: "faturas"
            referencedColumns: ["id"]
          },
        ]
      }
      caixas_mensais: {
        Row: {
          created_at: string
          fechado_em: string | null
          fechado_por: string | null
          id: string
          mes: string
          observacao: string | null
          status: string
          total_faturado: number
          total_inadimplencia: number
          total_pago: number
          total_recebido: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          mes: string
          observacao?: string | null
          status?: string
          total_faturado?: number
          total_inadimplencia?: number
          total_pago?: number
          total_recebido?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          fechado_em?: string | null
          fechado_por?: string | null
          id?: string
          mes?: string
          observacao?: string | null
          status?: string
          total_faturado?: number
          total_inadimplencia?: number
          total_pago?: number
          total_recebido?: number
          updated_at?: string
        }
        Relationships: []
      }
      campanha_historico_mensal: {
        Row: {
          ano: number
          mes: number
          valor_vendido: number
        }
        ComputedFields: never
        Insert: {
          ano: number
          mes: number
          valor_vendido: number
        }
        Update: {
          ano?: number
          mes?: number
          valor_vendido?: number
        }
        Relationships: [
          {
            foreignKeyName: "campanha_historico_mensal_ano_fkey"
            columns: ["ano"]
            isOneToOne: false
            referencedRelation: "campanhas_historicas"
            referencedColumns: ["ano"]
          },
        ]
      }
      campanhas_historicas: {
        Row: {
          ano: number
          created_at: string
          fonte: string
          resumo: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ano: number
          created_at?: string
          fonte: string
          resumo?: NonNullable<Json>
        }
        Update: {
          ano?: number
          created_at?: string
          fonte?: string
          resumo?: NonNullable<Json>
        }
        Relationships: []
      }
      cobrancas_extras: {
        Row: {
          ativa: boolean
          created_at: string
          created_by: string | null
          descricao: string
          id: string
          mes_inicial: string
          meses: number
          updated_at: string
          valor_mensal: number
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          created_at?: string
          created_by?: string | null
          descricao: string
          id?: string
          mes_inicial: string
          meses?: number
          updated_at?: string
          valor_mensal?: number
        }
        Update: {
          ativa?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string
          id?: string
          mes_inicial?: string
          meses?: number
          updated_at?: string
          valor_mensal?: number
        }
        Relationships: []
      }
      cobrancas_extras_empresas: {
        Row: {
          cobranca_id: string
          created_at: string
          empresa_id: string
          id: string
          valor_mensal: number | null
        }
        ComputedFields: never
        Insert: {
          cobranca_id: string
          created_at?: string
          empresa_id: string
          id?: string
          valor_mensal?: number | null
        }
        Update: {
          cobranca_id?: string
          created_at?: string
          empresa_id?: string
          id?: string
          valor_mensal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cobrancas_extras_empresas_cobranca_id_fkey"
            columns: ["cobranca_id"]
            isOneToOne: false
            referencedRelation: "cobrancas_extras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_extras_empresas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_financeiras: {
        Row: {
          campanha_fim: string
          campanha_inicio: string
          created_at: string
          dia_vencimento: number
          dia_vencimento_extras: number | null
          dia_vencimento_mensalidade: number | null
          dias_atraso_bloqueio: number
          id: string
          percentual_mensal: number
          salario_minimo: number
          updated_at: string
          valor_ponto: number
          vencimento_saldo: string
        }
        ComputedFields: never
        Insert: {
          campanha_fim?: string
          campanha_inicio?: string
          created_at?: string
          dia_vencimento?: number
          dia_vencimento_extras?: number | null
          dia_vencimento_mensalidade?: number | null
          dias_atraso_bloqueio?: number
          id?: string
          percentual_mensal?: number
          salario_minimo?: number
          updated_at?: string
          valor_ponto?: number
          vencimento_saldo?: string
        }
        Update: {
          campanha_fim?: string
          campanha_inicio?: string
          created_at?: string
          dia_vencimento?: number
          dia_vencimento_extras?: number | null
          dia_vencimento_mensalidade?: number | null
          dias_atraso_bloqueio?: number
          id?: string
          percentual_mensal?: number
          salario_minimo?: number
          updated_at?: string
          valor_ponto?: number
          vencimento_saldo?: string
        }
        Relationships: []
      }
      contas_bancarias: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          banco: string
          conta: string
          created_at: string
          id: string
          saldo_aplicado: number
          saldo_conta: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          banco?: string
          conta: string
          created_at?: string
          id?: string
          saldo_aplicado?: number
          saldo_conta?: number
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          banco?: string
          conta?: string
          created_at?: string
          id?: string
          saldo_aplicado?: number
          saldo_conta?: number
        }
        Relationships: []
      }
      empresa_usuarios: {
        Row: {
          created_at: string
          empresa_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "empresa_usuarios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          ativa: boolean | null
          bloqueada: boolean
          categoria: string | null
          cidade: string | null
          cnpj: string | null
          contato: string | null
          created_at: string | null
          demo: boolean
          email: string | null
          endereco: string | null
          estado: string | null
          id: string
          logo_url: string | null
          motivo_bloqueio: string | null
          nome: string
          redes_sociais: string | null
          telefone: string | null
          telefone2: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean | null
          bloqueada?: boolean
          categoria?: string | null
          cidade?: string | null
          cnpj?: string | null
          contato?: string | null
          created_at?: string | null
          demo?: boolean
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          motivo_bloqueio?: string | null
          nome: string
          redes_sociais?: string | null
          telefone?: string | null
          telefone2?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ativa?: boolean | null
          bloqueada?: boolean
          categoria?: string | null
          cidade?: string | null
          cnpj?: string | null
          contato?: string | null
          created_at?: string | null
          demo?: boolean
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          motivo_bloqueio?: string | null
          nome?: string
          redes_sociais?: string | null
          telefone?: string | null
          telefone2?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fatura_itens: {
        Row: {
          cobranca_extra_id: string | null
          created_at: string
          descricao: string
          fatura_id: string
          id: string
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          cobranca_extra_id?: string | null
          created_at?: string
          descricao: string
          fatura_id: string
          id?: string
          tipo: string
          valor?: number
        }
        Update: {
          cobranca_extra_id?: string | null
          created_at?: string
          descricao?: string
          fatura_id?: string
          id?: string
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "fatura_itens_cobranca_extra_id_fkey"
            columns: ["cobranca_extra_id"]
            isOneToOne: false
            referencedRelation: "cobrancas_extras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fatura_itens_fatura_id_fkey"
            columns: ["fatura_id"]
            isOneToOne: false
            referencedRelation: "faturas"
            referencedColumns: ["id"]
          },
        ]
      }
      faturas: {
        Row: {
          created_at: string
          custo_pontos_total: number
          empresa_id: string
          id: string
          manual: boolean
          mes: string
          observacao: string | null
          pago_em: string | null
          pontos: number
          status: string
          tipo_cobranca: string
          tipo_manual: string | null
          updated_at: string
          valor_editado: boolean
          valor_extras: number
          valor_mensalidade: number
          valor_pago: number
          valor_pontos_mes: number
          valor_total: number
          vencimento: string
          vencimento_extras: string | null
          vencimento_mensalidade: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo_pontos_total?: number
          empresa_id: string
          id?: string
          manual?: boolean
          mes: string
          observacao?: string | null
          pago_em?: string | null
          pontos?: number
          status?: string
          tipo_cobranca?: string
          tipo_manual?: string | null
          updated_at?: string
          valor_editado?: boolean
          valor_extras?: number
          valor_mensalidade?: number
          valor_pago?: number
          valor_pontos_mes?: number
          valor_total?: number
          vencimento: string
          vencimento_extras?: string | null
          vencimento_mensalidade?: string | null
        }
        Update: {
          created_at?: string
          custo_pontos_total?: number
          empresa_id?: string
          id?: string
          manual?: boolean
          mes?: string
          observacao?: string | null
          pago_em?: string | null
          pontos?: number
          status?: string
          tipo_cobranca?: string
          tipo_manual?: string | null
          updated_at?: string
          valor_editado?: boolean
          valor_extras?: number
          valor_mensalidade?: number
          valor_pago?: number
          valor_pontos_mes?: number
          valor_total?: number
          vencimento?: string
          vencimento_extras?: string | null
          vencimento_mensalidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "faturas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      integracao_tokens: {
        Row: {
          nome: string
          token: string
        }
        ComputedFields: never
        Insert: {
          nome: string
          token: string
        }
        Update: {
          nome?: string
          token?: string
        }
        Relationships: []
      }
      movimentacoes_financeiras: {
        Row: {
          categoria: string | null
          created_at: string
          created_by: string | null
          data: string
          descricao: string
          empresa_id: string | null
          fatura_id: string | null
          id: string
          mes: string
          tipo: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          descricao: string
          empresa_id?: string | null
          fatura_id?: string | null
          id?: string
          mes: string
          tipo: string
          updated_at?: string
          valor: number
        }
        Update: {
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          descricao?: string
          empresa_id?: string | null
          fatura_id?: string | null
          id?: string
          mes?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_financeiras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_financeiras_fatura_id_fkey"
            columns: ["fatura_id"]
            isOneToOne: false
            referencedRelation: "faturas"
            referencedColumns: ["id"]
          },
        ]
      }
      premiacoes: {
        Row: {
          ativa: boolean | null
          created_at: string | null
          descricao: string | null
          id: string
          imagem_url: string | null
          nome: string
          ordem: number | null
          pontos_necessarios: number
          valor_premio: number
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          imagem_url?: string | null
          nome: string
          ordem?: number | null
          pontos_necessarios: number
          valor_premio?: number
        }
        Update: {
          ativa?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          imagem_url?: string | null
          nome?: string
          ordem?: number | null
          pontos_necessarios?: number
          valor_premio?: number
        }
        Relationships: []
      }
      premiacoes_snapshot: {
        Row: {
          arquiteto_id: string
          categoria_premio: number
          created_at: string
          custo: number
          empresa_id: string
          id: string
          pontos: number
          vendas: number
        }
        ComputedFields: never
        Insert: {
          arquiteto_id: string
          categoria_premio?: number
          created_at?: string
          custo?: number
          empresa_id: string
          id?: string
          pontos?: number
          vendas?: number
        }
        Update: {
          arquiteto_id?: string
          categoria_premio?: number
          created_at?: string
          custo?: number
          empresa_id?: string
          id?: string
          pontos?: number
          vendas?: number
        }
        Relationships: [
          {
            foreignKeyName: "premiacoes_snapshot_arquiteto_id_fkey"
            columns: ["arquiteto_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "premiacoes_snapshot_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          aniversariante_nome: string | null
          apresentacao: string | null
          bairro: string | null
          celular: string | null
          cep: string | null
          cidade: string | null
          cnpj_cpf: string | null
          complemento: string | null
          created_at: string | null
          email: string
          endereco: string | null
          estado: string | null
          facebook: string | null
          id: string
          imagem_profissional: string | null
          instagram: string | null
          nascimento: string | null
          nome: string
          nome_divulgacao: string | null
          numero: string | null
          observacao: string | null
          profissao: string | null
          rg: string | null
          senha_alterada: boolean
          sexo: Database["public"]["Enums"]["sexo_type"] | null
          telefone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          aniversariante_nome?: string | null
          apresentacao?: string | null
          bairro?: string | null
          celular?: string | null
          cep?: string | null
          cidade?: string | null
          cnpj_cpf?: string | null
          complemento?: string | null
          created_at?: string | null
          email: string
          endereco?: string | null
          estado?: string | null
          facebook?: string | null
          id: string
          imagem_profissional?: string | null
          instagram?: string | null
          nascimento?: string | null
          nome: string
          nome_divulgacao?: string | null
          numero?: string | null
          observacao?: string | null
          profissao?: string | null
          rg?: string | null
          senha_alterada?: boolean
          sexo?: Database["public"]["Enums"]["sexo_type"] | null
          telefone?: string | null
          updated_at?: string | null
        }
        Update: {
          aniversariante_nome?: string | null
          apresentacao?: string | null
          bairro?: string | null
          celular?: string | null
          cep?: string | null
          cidade?: string | null
          cnpj_cpf?: string | null
          complemento?: string | null
          created_at?: string | null
          email?: string
          endereco?: string | null
          estado?: string | null
          facebook?: string | null
          id?: string
          imagem_profissional?: string | null
          instagram?: string | null
          nascimento?: string | null
          nome?: string
          nome_divulgacao?: string | null
          numero?: string | null
          observacao?: string | null
          profissao?: string | null
          rg?: string | null
          senha_alterada?: boolean
          sexo?: Database["public"]["Enums"]["sexo_type"] | null
          telefone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saldo_campanha: {
        Row: {
          ano: number
          created_at: string
          empresa_id: string
          id: string
          quitado: boolean
          updated_at: string
          valor_acumulado: number
          valor_pago: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          ano: number
          created_at?: string
          empresa_id: string
          id?: string
          quitado?: boolean
          updated_at?: string
          valor_acumulado?: number
          valor_pago?: number
          vencimento?: string | null
        }
        Update: {
          ano?: number
          created_at?: string
          empresa_id?: string
          id?: string
          quitado?: boolean
          updated_at?: string
          valor_acumulado?: number
          valor_pago?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saldo_campanha_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacoes_exclusao: {
        Row: {
          cpf_cnpj: string | null
          created_at: string
          email: string
          id: string
          motivo: string | null
          nome: string
          observacao_interna: string | null
          processado_em: string | null
          processado_por: string | null
          status: string
          tipo: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cpf_cnpj?: string | null
          created_at?: string
          email: string
          id?: string
          motivo?: string | null
          nome: string
          observacao_interna?: string | null
          processado_em?: string | null
          processado_por?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cpf_cnpj?: string | null
          created_at?: string
          email?: string
          id?: string
          motivo?: string | null
          nome?: string
          observacao_interna?: string | null
          processado_em?: string | null
          processado_por?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      stories: {
        Row: {
          botao_link: string | null
          botao_texto: string | null
          created_at: string
          created_by: string | null
          duracao_segundos: number
          empresa_id: string | null
          fim: string | null
          id: string
          inicio: string
          media_path: string
          media_tipo: string
        }
        ComputedFields: never
        Insert: {
          botao_link?: string | null
          botao_texto?: string | null
          created_at?: string
          created_by?: string | null
          duracao_segundos?: number
          empresa_id?: string | null
          fim?: string | null
          id?: string
          inicio?: string
          media_path: string
          media_tipo?: string
        }
        Update: {
          botao_link?: string | null
          botao_texto?: string | null
          created_at?: string
          created_by?: string | null
          duracao_segundos?: number
          empresa_id?: string | null
          fim?: string | null
          id?: string
          inicio?: string
          media_path?: string
          media_tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "stories_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      story_visualizacoes: {
        Row: {
          story_id: string
          user_id: string
          visto_em: string
        }
        ComputedFields: never
        Insert: {
          story_id: string
          user_id: string
          visto_em?: string
        }
        Update: {
          story_id?: string
          user_id?: string
          visto_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_visualizacoes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      upgrade_email_estado: {
        Row: {
          arquiteto_id: string
          maior_limite: number
        }
        ComputedFields: never
        Insert: {
          arquiteto_id: string
          maior_limite?: number
        }
        Update: {
          arquiteto_id?: string
          maior_limite?: number
        }
        Relationships: [
          {
            foreignKeyName: "upgrade_email_estado_arquiteto_id_fkey"
            columns: ["arquiteto_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      upgrade_email_outbox: {
        Row: {
          arquiteto_id: string
          bloqueado_ate: string | null
          created_at: string
          data_upgrade: string
          de_nivel: string
          email: string
          enviado_em: string | null
          id: string
          limite: number
          nome: string
          para_nivel: string
          pontos: number
          proxima_tentativa: string
          tentativas: number
          ultimo_erro: string | null
        }
        ComputedFields: never
        Insert: {
          arquiteto_id: string
          bloqueado_ate?: string | null
          created_at?: string
          data_upgrade: string
          de_nivel: string
          email: string
          enviado_em?: string | null
          id?: string
          limite: number
          nome: string
          para_nivel: string
          pontos: number
          proxima_tentativa?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Update: {
          arquiteto_id?: string
          bloqueado_ate?: string | null
          created_at?: string
          data_upgrade?: string
          de_nivel?: string
          email?: string
          enviado_em?: string | null
          id?: string
          limite?: number
          nome?: string
          para_nivel?: string
          pontos?: number
          proxima_tentativa?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "upgrade_email_outbox_arquiteto_id_fkey"
            columns: ["arquiteto_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendas: {
        Row: {
          arquiteto_id: string
          cliente_nome: string | null
          cliente_telefone: string | null
          created_at: string | null
          data_venda: string
          descricao: string | null
          empresa_id: string
          id: string
          nota_fiscal: string | null
          observacao: string | null
          pontos_calculados: number
          updated_at: string | null
          valor_venda: number
        }
        ComputedFields: never
        Insert: {
          arquiteto_id: string
          cliente_nome?: string | null
          cliente_telefone?: string | null
          created_at?: string | null
          data_venda?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nota_fiscal?: string | null
          observacao?: string | null
          pontos_calculados: number
          updated_at?: string | null
          valor_venda: number
        }
        Update: {
          arquiteto_id?: string
          cliente_nome?: string | null
          cliente_telefone?: string | null
          created_at?: string | null
          data_venda?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nota_fiscal?: string | null
          observacao?: string | null
          pontos_calculados?: number
          updated_at?: string | null
          valor_venda?: number
        }
        Relationships: [
          {
            foreignKeyName: "vendas_arquiteto_id_fkey"
            columns: ["arquiteto_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      arquiteto_tem_venda_com_empresa: {
        Args: { _empresa_id: string; _user_id: string }
        Returns: boolean
      }
      claim_upgrade_emails: {
        Args: Record<PropertyKey, never>
        Returns: {
          arquiteto_id: string
          bloqueado_ate: string | null
          created_at: string
          data_upgrade: string
          de_nivel: string
          email: string
          enviado_em: string | null
          id: string
          limite: number
          nome: string
          para_nivel: string
          pontos: number
          proxima_tentativa: string
          tentativas: number
          ultimo_erro: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "upgrade_email_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      criar_fatura_manual: {
        Args: {
          _descricao: string
          _empresa_id: string
          _tipo: string
          _valor: number
          _vencimento: string
        }
        Returns: string
      }
      definir_bloqueio_empresa: {
        Args: {
          _bloquear: boolean
          _empresa_id: string
          _justificativa: string
        }
        Returns: undefined
      }
      editar_valor_fatura: {
        Args: { _fatura_id: string; _tipo: string; _valor: number }
        Returns: undefined
      }
      empresa_esta_bloqueada: {
        Args: { _empresa_id: string }
        Returns: boolean
      }
      enfileirar_upgrade_email: {
        Args: { _arquiteto_id: string; _data: string }
        Returns: undefined
      }
      excluir_boleto: { Args: { _boleto_id: string }; Returns: undefined }
      excluir_fatura: { Args: { _fatura_id: string }; Returns: undefined }
      exportar_contatos_profissionais: {
        Args: Record<PropertyKey, never>
        Returns: {
          bairro: string
          celular: string
          cep: string
          cidade: string
          complemento: string
          email: string
          endereco: string
          estado: string
          facebook: string
          instagram: string
          nome: string
          nome_divulgacao: string
          numero: string
          profissao: string
          telefone: string
        }[]
      }
      fechar_caixa: { Args: { _mes: string }; Returns: Json }
      gerar_faturas_mes: { Args: { _mes: string }; Returns: Json }
      get_admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      get_aniversariantes: {
        Args: Record<PropertyKey, never>
        Returns: {
          celular: string
          dia: number
          id: string
          imagem_profissional: string
          instagram: string
          mes: number
          nome: string
          profissao: string
        }[]
      }
      get_bb_webhook_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_indicadores_grupo_lojista: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_profissionais_publicos: {
        Args: Record<PropertyKey, never>
        Returns: {
          cidade: string
          estado: string
          id: string
          imagem_profissional: string
          nome: string
          nome_divulgacao: string
          profissao: string
        }[]
      }
      get_ranking_arquitetos: {
        Args: Record<PropertyKey, never>
        Returns: {
          ano: number
          arquiteto_id: string
          mes: number
          nome: string
          total: number
        }[]
      }
      get_ranking_geral: {
        Args: Record<PropertyKey, never>
        Returns: {
          empresas: number
          id: string
          nome: string
          pontos: number
          vendas: number
        }[]
      }
      get_rateio_premiacao_empresa: {
        Args: { _empresa_id: string }
        Returns: Json
      }
      get_relatorio_financeiro_empresa: {
        Args: { _empresa_id: string; _mes: string }
        Returns: Json
      }
      get_ultimos_upgrades: {
        Args: { _empresa_id?: string }
        Returns: {
          arquiteto_id: string
          data_upgrade: string
          de_nivel: string
          imagem_profissional: string
          nome: string
          para_nivel: string
          pontos_no_upgrade: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_empresa_owner: {
        Args: { _empresa_id: string; _user_id: string }
        Returns: boolean
      }
      is_financeiro: { Args: { _user_id: string }; Returns: boolean }
      marcar_faturas_vencidas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      proximo_numero_boleto: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      reabrir_caixa: { Args: { _mes: string }; Returns: undefined }
      registrar_pagamento_boleto: {
        Args: {
          _boleto_id: string
          _codigo_estado: number
          _data: string
          _valor: number
        }
        Returns: undefined
      }
      registrar_pagamento_fatura: {
        Args: { _data: string; _fatura_id: string; _valor: number }
        Returns: undefined
      }
      test_upgrade_email_rules: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      upgrade_email_nivel: {
        Args: { _pontos: number }
        Returns: {
          limite: number
          nome: string
        }[]
      }
      wake_upgrade_emails: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "arquiteto" | "empresa" | "gestor" | "financeiro" | "auditor"
      sexo_type: "masculino" | "feminino" | "outro" | "prefiro_nao_informar"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["arquiteto", "empresa", "gestor", "financeiro", "auditor"],
      sexo_type: ["masculino", "feminino", "outro", "prefiro_nao_informar"],
    },
  },
} as const
