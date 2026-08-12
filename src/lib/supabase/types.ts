export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          operationName?: string
          query?: string
          variables?: Json
          extensions?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agent_sessions: {
        Row: {
          active_sandbox_pass: number
          active_speculative_branches: Json
          active_swarm_locks: Json
          active_turn_index: number
          agent_checkpoints: Json
          agent_last_lint_score: number
          agent_reference_diagnostics: Json
          agent_symbol_map: Json
          agent_trajectory_count: number
          app_id: string | null
          branch_id: string
          branch_name: string
          buildspec: Json
          cas_code_pointers: Json
          context_dsl_policy: string
          context_summary: string | null
          context_telemetry: Json
          context_tree_nodes: Json
          context_window: Json
          created_at: string
          dsl_execution_metrics: Json
          hierarchical_memory: Json
          id: string
          last_agent_checkpoint: string | null
          last_branch_merged_at: string | null
          messages: Json | null
          parent_session_id: string | null
          pass_number: number
          pass_snapshots: Json | null
          phase: string
          prompt_cache_metadata: Json
          sandbox_sync_status: string
          session_id: string
          token_budget_usage: Json
          turn_snapshots: Json
          updated_at: string
          user_id: string | null
          vfs_diff_ledger: Json
        }
        Insert: {
          active_sandbox_pass?: number
          active_speculative_branches?: Json
          active_swarm_locks?: Json
          active_turn_index?: number
          agent_checkpoints?: Json
          agent_last_lint_score?: number
          agent_reference_diagnostics?: Json
          agent_symbol_map?: Json
          agent_trajectory_count?: number
          app_id?: string | null
          branch_id?: string
          branch_name?: string
          buildspec: Json
          cas_code_pointers?: Json
          context_dsl_policy?: string
          context_summary?: string | null
          context_telemetry?: Json
          context_tree_nodes?: Json
          context_window?: Json
          created_at?: string
          dsl_execution_metrics?: Json
          hierarchical_memory?: Json
          id?: string
          last_agent_checkpoint?: string | null
          last_branch_merged_at?: string | null
          messages?: Json | null
          parent_session_id?: string | null
          pass_number?: number
          pass_snapshots?: Json | null
          phase?: string
          prompt_cache_metadata?: Json
          sandbox_sync_status?: string
          session_id: string
          token_budget_usage?: Json
          turn_snapshots?: Json
          updated_at?: string
          user_id?: string | null
          vfs_diff_ledger?: Json
        }
        Update: {
          active_sandbox_pass?: number
          active_speculative_branches?: Json
          active_swarm_locks?: Json
          active_turn_index?: number
          agent_checkpoints?: Json
          agent_last_lint_score?: number
          agent_reference_diagnostics?: Json
          agent_symbol_map?: Json
          agent_trajectory_count?: number
          app_id?: string | null
          branch_id?: string
          branch_name?: string
          buildspec?: Json
          cas_code_pointers?: Json
          context_dsl_policy?: string
          context_summary?: string | null
          context_telemetry?: Json
          context_tree_nodes?: Json
          context_window?: Json
          created_at?: string
          dsl_execution_metrics?: Json
          hierarchical_memory?: Json
          id?: string
          last_agent_checkpoint?: string | null
          last_branch_merged_at?: string | null
          messages?: Json | null
          parent_session_id?: string | null
          pass_number?: number
          pass_snapshots?: Json | null
          phase?: string
          prompt_cache_metadata?: Json
          sandbox_sync_status?: string
          session_id?: string
          token_budget_usage?: Json
          turn_snapshots?: Json
          updated_at?: string
          user_id?: string | null
          vfs_diff_ledger?: Json
        }
        Relationships: [
          {
            foreignKeyName: "agent_sessions_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_sessions_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_bookmarks: {
        Row: {
          app_id: string
          created_at: string
          id: string
          notes: string | null
          user_id: string
        }
        Insert: {
          app_id: string
          created_at?: string
          id?: string
          notes?: string | null
          user_id: string
        }
        Update: {
          app_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_bookmarks_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_bookmarks_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_collaborators: {
        Row: {
          added_at: string
          app_id: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          added_at?: string
          app_id: string
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          added_at?: string
          app_id?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_collaborators_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_collaborators_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_collaborators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_collaborators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_comments: {
        Row: {
          app_id: string
          comment_text: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          user_username: string
        }
        Insert: {
          app_id: string
          comment_text: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          user_username: string
        }
        Update: {
          app_id?: string
          comment_text?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          user_username?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_comments_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_comments_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_deployments: {
        Row: {
          app_id: string
          build_logs: string | null
          deployed_at: string
          deployment_url: string
          id: string
          owner_id: string
          status: string
        }
        Insert: {
          app_id: string
          build_logs?: string | null
          deployed_at?: string
          deployment_url: string
          id?: string
          owner_id: string
          status?: string
        }
        Update: {
          app_id?: string
          build_logs?: string | null
          deployed_at?: string
          deployment_url?: string
          id?: string
          owner_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_deployments_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_deployments_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_deployments_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_deployments_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_domains: {
        Row: {
          app_id: string | null
          created_at: string
          hostname: string
          id: string
          is_verified: boolean
          target_app_slug: string | null
          target_username: string
        }
        Insert: {
          app_id?: string | null
          created_at?: string
          hostname: string
          id?: string
          is_verified?: boolean
          target_app_slug?: string | null
          target_username: string
        }
        Update: {
          app_id?: string | null
          created_at?: string
          hostname?: string
          id?: string
          is_verified?: boolean
          target_app_slug?: string | null
          target_username?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_domains_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_domains_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
        ]
      }
      app_passes: {
        Row: {
          app_id: string
          buildspec: Json
          created_at: string
          id: string
          pass_number: number
          pass_title: string
          source_files: Json | null
        }
        Insert: {
          app_id: string
          buildspec: Json
          created_at?: string
          id?: string
          pass_number: number
          pass_title: string
          source_files?: Json | null
        }
        Update: {
          app_id?: string
          buildspec?: Json
          created_at?: string
          id?: string
          pass_number?: number
          pass_title?: string
          source_files?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "app_passes_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_passes_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
        ]
      }
      app_stars: {
        Row: {
          app_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          app_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          app_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_stars_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_stars_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_stars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_stars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      app_transfers: {
        Row: {
          app_id: string
          from_user_id: string
          from_username: string
          id: string
          to_user_id: string
          to_username: string
          transferred_at: string
        }
        Insert: {
          app_id: string
          from_user_id: string
          from_username: string
          id?: string
          to_user_id: string
          to_username: string
          transferred_at?: string
        }
        Update: {
          app_id?: string
          from_user_id?: string
          from_username?: string
          id?: string
          to_user_id?: string
          to_username?: string
          transferred_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_transfers_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_transfers_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_transfers_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_transfers_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "app_transfers_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_transfers_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      apps: {
        Row: {
          active_branch_id: string
          active_speculative_branches: Json
          active_swarm_locks: Json
          active_turn_index: number
          agent_last_lint_score: number
          agent_symbol_map: Json
          app_slug: string
          blob_count: number
          cas_root_hash: string | null
          category: string
          context_dsl_policy: string
          context_telemetry: Json
          context_window: Json
          cover_image_url: string | null
          created_at: string
          current_pass_id: number
          description: string | null
          forked_from: Json | null
          forks_count: number
          hierarchical_memory: Json
          html_content: string | null
          id: string
          integrity_status: string
          is_featured: boolean
          last_agent_checkpoint: string | null
          last_branch_merged_at: string | null
          last_gc_run_at: string | null
          owner_id: string
          owner_username: string
          parent_template_id: string | null
          passes_count: number
          r2_sandbox_path: string | null
          root_app_origin: Json | null
          sandbox_last_synced_at: string | null
          sandbox_lease_expires_at: string | null
          sandbox_lease_token: string | null
          sandbox_manifest: Json | null
          sandbox_type: string
          sandbox_url: string | null
          sandbox_version: number
          shipped_via: string | null
          stars_count: number
          storage_bytes_count: number
          storage_quota_bytes: number
          sync_ledger_version: number
          tags: string[] | null
          theme_config: Json | null
          title: string
          updated_at: string
          views_count: number
          visibility: string
        }
        Insert: {
          active_branch_id?: string
          active_speculative_branches?: Json
          active_swarm_locks?: Json
          active_turn_index?: number
          agent_last_lint_score?: number
          agent_symbol_map?: Json
          app_slug: string
          blob_count?: number
          cas_root_hash?: string | null
          category?: string
          context_dsl_policy?: string
          context_telemetry?: Json
          context_window?: Json
          cover_image_url?: string | null
          created_at?: string
          current_pass_id?: number
          description?: string | null
          forked_from?: Json | null
          forks_count?: number
          hierarchical_memory?: Json
          html_content?: string | null
          id?: string
          integrity_status?: string
          is_featured?: boolean
          last_agent_checkpoint?: string | null
          last_branch_merged_at?: string | null
          last_gc_run_at?: string | null
          owner_id: string
          owner_username: string
          parent_template_id?: string | null
          passes_count?: number
          r2_sandbox_path?: string | null
          root_app_origin?: Json | null
          sandbox_last_synced_at?: string | null
          sandbox_lease_expires_at?: string | null
          sandbox_lease_token?: string | null
          sandbox_manifest?: Json | null
          sandbox_type?: string
          sandbox_url?: string | null
          sandbox_version?: number
          shipped_via?: string | null
          stars_count?: number
          storage_bytes_count?: number
          storage_quota_bytes?: number
          sync_ledger_version?: number
          tags?: string[] | null
          theme_config?: Json | null
          title: string
          updated_at?: string
          views_count?: number
          visibility?: string
        }
        Update: {
          active_branch_id?: string
          active_speculative_branches?: Json
          active_swarm_locks?: Json
          active_turn_index?: number
          agent_last_lint_score?: number
          agent_symbol_map?: Json
          app_slug?: string
          blob_count?: number
          cas_root_hash?: string | null
          category?: string
          context_dsl_policy?: string
          context_telemetry?: Json
          context_window?: Json
          cover_image_url?: string | null
          created_at?: string
          current_pass_id?: number
          description?: string | null
          forked_from?: Json | null
          forks_count?: number
          hierarchical_memory?: Json
          html_content?: string | null
          id?: string
          integrity_status?: string
          is_featured?: boolean
          last_agent_checkpoint?: string | null
          last_branch_merged_at?: string | null
          last_gc_run_at?: string | null
          owner_id?: string
          owner_username?: string
          parent_template_id?: string | null
          passes_count?: number
          r2_sandbox_path?: string | null
          root_app_origin?: Json | null
          sandbox_last_synced_at?: string | null
          sandbox_lease_expires_at?: string | null
          sandbox_lease_token?: string | null
          sandbox_manifest?: Json | null
          sandbox_type?: string
          sandbox_url?: string | null
          sandbox_version?: number
          shipped_via?: string | null
          stars_count?: number
          storage_bytes_count?: number
          storage_quota_bytes?: number
          sync_ledger_version?: number
          tags?: string[] | null
          theme_config?: Json | null
          title?: string
          updated_at?: string
          views_count?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "apps_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apps_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      developer_api_keys: {
        Row: {
          created_at: string
          id: string
          key_hash: string
          key_name: string
          key_prefix: string
          last_used_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          key_hash: string
          key_name?: string
          key_prefix: string
          last_used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          key_hash?: string
          key_name?: string
          key_prefix?: string
          last_used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_api_keys_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "developer_api_keys_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      developer_rate_limits: {
        Row: {
          id: string
          key_prefix: string
          request_count: number
          user_id: string
          window_start_at: string
        }
        Insert: {
          id?: string
          key_prefix: string
          request_count?: number
          user_id: string
          window_start_at?: string
        }
        Update: {
          id?: string
          key_prefix?: string
          request_count?: number
          user_id?: string
          window_start_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_rate_limits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "developer_rate_limits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      developer_webhook_logs: {
        Row: {
          delivered_at: string
          delivery_latency_ms: number | null
          error_message: string | null
          event_type: string
          id: string
          payload: Json
          response_body: string | null
          response_status: number | null
          success: boolean
          target_url: string
          user_id: string
          webhook_id: string
        }
        Insert: {
          delivered_at?: string
          delivery_latency_ms?: number | null
          error_message?: string | null
          event_type: string
          id?: string
          payload: Json
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          target_url: string
          user_id: string
          webhook_id: string
        }
        Update: {
          delivered_at?: string
          delivery_latency_ms?: number | null
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          target_url?: string
          user_id?: string
          webhook_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_webhook_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "developer_webhook_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "developer_webhook_logs_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: false
            referencedRelation: "developer_webhooks"
            referencedColumns: ["id"]
          },
        ]
      }
      developer_webhooks: {
        Row: {
          created_at: string
          event_types: string[]
          id: string
          is_active: boolean
          last_triggered_at: string | null
          secret_token: string
          target_url: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_types?: string[]
          id?: string
          is_active?: boolean
          last_triggered_at?: string | null
          secret_token: string
          target_url: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_types?: string[]
          id?: string
          is_active?: boolean
          last_triggered_at?: string | null
          secret_token?: string
          target_url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_webhooks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "developer_webhooks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      guided_spec_history: {
        Row: {
          breadboard_spec: Json | null
          collected_specs: Json | null
          completeness_percent: number
          created_at: string
          id: string
          living_markdown: string
          session_id: string
          user_id: string | null
        }
        Insert: {
          breadboard_spec?: Json | null
          collected_specs?: Json | null
          completeness_percent?: number
          created_at?: string
          id?: string
          living_markdown?: string
          session_id: string
          user_id?: string | null
        }
        Update: {
          breadboard_spec?: Json | null
          collected_specs?: Json | null
          completeness_percent?: number
          created_at?: string
          id?: string
          living_markdown?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guided_spec_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guided_spec_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badges: string[] | null
          bio: string | null
          created_at: string
          display_name: string
          github: string | null
          id: string
          role: string
          updated_at: string
          username: string
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          created_at?: string
          display_name: string
          github?: string | null
          id: string
          role?: string
          updated_at?: string
          username: string
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          created_at?: string
          display_name?: string
          github?: string | null
          id?: string
          role?: string
          updated_at?: string
          username?: string
          website?: string | null
        }
        Relationships: []
      }
      usage_events_log: {
        Row: {
          created_at: string
          id: string
          idempotency_key: string | null
          metadata: Json
          metric_name: string
          units_consumed: number
          usage_signature: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          metric_name: string
          units_consumed?: number
          usage_signature?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          metric_name?: string
          units_consumed?: number
          usage_signature?: string | null
          user_id?: string
        }
        Relationships: []
      }
      usage_security_alerts: {
        Row: {
          alert_type: string
          created_at: string
          details: Json
          id: string
          severity: string
          user_id: string
        }
        Insert: {
          alert_type: string
          created_at?: string
          details?: Json
          id?: string
          severity?: string
          user_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string
          details?: Json
          id?: string
          severity?: string
          user_id?: string
        }
        Relationships: []
      }
      user_activity_logs: {
        Row: {
          app_id: string | null
          app_slug: string | null
          created_at: string
          detail: string | null
          event_type: string
          id: string
          title: string
          user_id: string
          username: string
        }
        Insert: {
          app_id?: string | null
          app_slug?: string | null
          created_at?: string
          detail?: string | null
          event_type: string
          id?: string
          title: string
          user_id: string
          username: string
        }
        Update: {
          app_id?: string | null
          app_slug?: string | null
          created_at?: string
          detail?: string | null
          event_type?: string
          id?: string
          title?: string
          user_id?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_activity_logs_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "trending_apps_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_discovery_selections: {
        Row: {
          action_option: Json | null
          compiled_prompt: string
          concept_option: Json | null
          created_at: string
          id: string
          session_id: string
          superpower_option: Json | null
          theme_option: Json | null
          user_id: string | null
        }
        Insert: {
          action_option?: Json | null
          compiled_prompt: string
          concept_option?: Json | null
          created_at?: string
          id?: string
          session_id: string
          superpower_option?: Json | null
          theme_option?: Json | null
          user_id?: string | null
        }
        Update: {
          action_option?: Json | null
          compiled_prompt?: string
          concept_option?: Json | null
          created_at?: string
          id?: string
          session_id?: string
          superpower_option?: Json | null
          theme_option?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_discovery_selections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_discovery_selections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_stripe_customers: {
        Row: {
          created_at: string
          id: string
          payment_status: string
          stripe_customer_id: string
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          payment_status?: string
          stripe_customer_id: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          payment_status?: string
          stripe_customer_id?: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          billing_cycle: string
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          plan_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_cycle: string
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          plan_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_cycle?: string
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          plan_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_usage_ledger: {
        Row: {
          active_apps_count: number
          active_apps_limit: number
          created_at: string
          custom_domains_count: number
          custom_domains_limit: number
          id: string
          monthly_build_count: number
          monthly_build_limit: number
          period_reset_at: string
          storage_limit_bytes: number
          storage_used_bytes: number
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          active_apps_count?: number
          active_apps_limit?: number
          created_at?: string
          custom_domains_count?: number
          custom_domains_limit?: number
          id?: string
          monthly_build_count?: number
          monthly_build_limit?: number
          period_reset_at?: string
          storage_limit_bytes?: number
          storage_used_bytes?: number
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          active_apps_count?: number
          active_apps_limit?: number
          created_at?: string
          custom_domains_count?: number
          custom_domains_limit?: number
          id?: string
          monthly_build_count?: number
          monthly_build_limit?: number
          period_reset_at?: string
          storage_limit_bytes?: number
          storage_used_bytes?: number
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
    }
    Views: {
      trending_apps_view: {
        Row: {
          app_slug: string | null
          created_at: string | null
          current_pass_id: number | null
          description: string | null
          forked_from: Json | null
          forks_count: number | null
          id: string | null
          owner_id: string | null
          owner_username: string | null
          passes_count: number | null
          root_app_origin: Json | null
          stars_count: number | null
          tags: string[] | null
          theme_config: Json | null
          title: string | null
          trending_score: number | null
          updated_at: string | null
          views_count: number | null
          visibility: string | null
        }
        Insert: {
          app_slug?: string | null
          created_at?: string | null
          current_pass_id?: number | null
          description?: string | null
          forked_from?: Json | null
          forks_count?: number | null
          id?: string | null
          owner_id?: string | null
          owner_username?: string | null
          passes_count?: number | null
          root_app_origin?: Json | null
          stars_count?: number | null
          tags?: string[] | null
          theme_config?: Json | null
          title?: string | null
          trending_score?: never
          updated_at?: string | null
          views_count?: number | null
          visibility?: string | null
        }
        Update: {
          app_slug?: string | null
          created_at?: string | null
          current_pass_id?: number | null
          description?: string | null
          forked_from?: Json | null
          forks_count?: number | null
          id?: string | null
          owner_id?: string | null
          owner_username?: string | null
          passes_count?: number | null
          root_app_origin?: Json | null
          stars_count?: number | null
          tags?: string[] | null
          theme_config?: Json | null
          title?: string | null
          trending_score?: never
          updated_at?: string | null
          views_count?: number | null
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "apps_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apps_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_stats_view"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_stats_view: {
        Row: {
          total_apps: number | null
          total_forks: number | null
          total_stars: number | null
          total_views: number | null
          user_id: string | null
          username: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      generate_usage_hmac: {
        Args: {
          p_user_id: string
          p_metric_name: string
          p_units: number
          p_timestamp: string
        }
        Returns: string
      }
      gtrgm_compress: {
        Args: {
          "": unknown
        }
        Returns: unknown
      }
      gtrgm_decompress: {
        Args: {
          "": unknown
        }
        Returns: unknown
      }
      gtrgm_in: {
        Args: {
          "": unknown
        }
        Returns: unknown
      }
      gtrgm_options: {
        Args: {
          "": unknown
        }
        Returns: undefined
      }
      gtrgm_out: {
        Args: {
          "": unknown
        }
        Returns: unknown
      }
      increment_app_views: {
        Args: {
          p_app_id: string
        }
        Returns: undefined
      }
      increment_user_build_count: {
        Args: {
          p_user_id: string
        }
        Returns: Json
      }
      record_metered_usage_event:
        | {
            Args: {
              p_user_id: string
              p_metric_name: string
              p_units?: number
              p_metadata?: Json
            }
            Returns: Json
          }
        | {
            Args: {
              p_user_id: string
              p_metric_name: string
              p_units?: number
              p_metadata?: Json
              p_idempotency_key?: string
            }
            Returns: Json
          }
      set_limit: {
        Args: {
          "": number
        }
        Returns: number
      }
      show_limit: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      show_trgm: {
        Args: {
          "": string
        }
        Returns: string[]
      }
      star_app: {
        Args: {
          p_app_id: string
        }
        Returns: undefined
      }
      toggle_app_bookmark: {
        Args: {
          p_app_id: string
        }
        Returns: boolean
      }
      unstar_app: {
        Args: {
          p_app_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

