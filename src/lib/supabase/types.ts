export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string;
          bio: string;
          website: string;
          github: string;
          badges: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          avatar_url?: string;
          bio?: string;
          website?: string;
          github?: string;
          badges?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string;
          avatar_url?: string;
          bio?: string;
          website?: string;
          github?: string;
          badges?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      apps: {
        Row: {
          id: string;
          app_slug: string;
          owner_id: string;
          owner_username: string;
          title: string;
          description: string;
          visibility: 'public' | 'private' | 'unlisted';
          theme_config: Json;
          forked_from: Json | null;
          root_app_origin: Json | null;
          stars_count: number;
          forks_count: number;
          views_count: number;
          passes_count: number;
          current_pass_id: number;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          app_slug: string;
          owner_id: string;
          owner_username: string;
          title: string;
          description?: string;
          visibility?: 'public' | 'private' | 'unlisted';
          theme_config?: Json;
          forked_from?: Json | null;
          root_app_origin?: Json | null;
          stars_count?: number;
          forks_count?: number;
          views_count?: number;
          passes_count?: number;
          current_pass_id?: number;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          app_slug?: string;
          owner_id?: string;
          owner_username?: string;
          title?: string;
          description?: string;
          visibility?: 'public' | 'private' | 'unlisted';
          theme_config?: Json;
          forked_from?: Json | null;
          root_app_origin?: Json | null;
          stars_count?: number;
          forks_count?: number;
          views_count?: number;
          passes_count?: number;
          current_pass_id?: number;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      app_stars: {
        Row: {
          id: string;
          app_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      app_collaborators: {
        Row: {
          id: string;
          app_id: string;
          user_id: string;
          role: 'editor' | 'viewer' | 'admin';
          added_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          user_id: string;
          role?: 'editor' | 'viewer' | 'admin';
          added_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          user_id?: string;
          role?: 'editor' | 'viewer' | 'admin';
          added_at?: string;
        };
      };
      app_transfers: {
        Row: {
          id: string;
          app_id: string;
          from_user_id: string;
          to_user_id: string;
          from_username: string;
          to_username: string;
          transferred_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          from_user_id: string;
          to_user_id: string;
          from_username: string;
          to_username: string;
          transferred_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          from_user_id?: string;
          to_user_id?: string;
          from_username?: string;
          to_username?: string;
          transferred_at?: string;
        };
      };
      app_domains: {
        Row: {
          id: string;
          hostname: string;
          target_username: string;
          target_app_slug: string | null;
          app_id: string | null;
          is_verified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          hostname: string;
          target_username: string;
          target_app_slug?: string | null;
          app_id?: string | null;
          is_verified?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          hostname?: string;
          target_username?: string;
          target_app_slug?: string | null;
          app_id?: string | null;
          is_verified?: boolean;
          created_at?: string;
        };
      };
      app_passes: {
        Row: {
          id: string;
          app_id: string;
          pass_number: number;
          pass_title: string;
          buildspec: Json;
          source_files: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          pass_number: number;
          pass_title: string;
          buildspec: Json;
          source_files?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          pass_number?: number;
          pass_title?: string;
          buildspec?: Json;
          source_files?: Json;
          created_at?: string;
        };
      };
      agent_sessions: {
        Row: {
          id: string;
          session_id: string;
          user_id: string | null;
          app_id: string | null;
          phase: 'voice' | 'conversation' | 'app_stage';
          pass_number: number;
          buildspec: Json;
          messages: Json;
          pass_snapshots: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id?: string | null;
          app_id?: string | null;
          phase?: 'voice' | 'conversation' | 'app_stage';
          pass_number?: number;
          buildspec: Json;
          messages?: Json;
          pass_snapshots?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string | null;
          app_id?: string | null;
          phase?: 'voice' | 'conversation' | 'app_stage';
          pass_number?: number;
          buildspec?: Json;
          messages?: Json;
          pass_snapshots?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_discovery_selections: {
        Row: {
          id: string;
          session_id: string;
          user_id: string | null;
          concept_option: Json | null;
          theme_option: Json | null;
          action_option: Json | null;
          superpower_option: Json | null;
          compiled_prompt: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id?: string | null;
          concept_option?: Json | null;
          theme_option?: Json | null;
          action_option?: Json | null;
          superpower_option?: Json | null;
          compiled_prompt: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string | null;
          concept_option?: Json | null;
          theme_option?: Json | null;
          action_option?: Json | null;
          superpower_option?: Json | null;
          compiled_prompt?: string;
          created_at?: string;
        };
      };
      guided_spec_history: {
        Row: {
          id: string;
          session_id: string;
          user_id: string | null;
          completeness_percent: number;
          collected_specs: Json;
          living_markdown: string;
          breadboard_spec: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id?: string | null;
          completeness_percent?: number;
          collected_specs?: Json;
          living_markdown?: string;
          breadboard_spec?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string | null;
          completeness_percent?: number;
          collected_specs?: Json;
          living_markdown?: string;
          breadboard_spec?: Json;
          created_at?: string;
        };
      };
      app_comments: {
        Row: {
          id: string;
          app_id: string;
          user_id: string;
          user_username: string;
          comment_text: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          user_id: string;
          user_username: string;
          comment_text: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          user_id?: string;
          user_username?: string;
          comment_text?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      app_deployments: {
        Row: {
          id: string;
          app_id: string;
          owner_id: string;
          deployment_url: string;
          status: 'queued' | 'building' | 'live' | 'failed';
          build_logs: string;
          deployed_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          owner_id: string;
          deployment_url: string;
          status?: 'queued' | 'building' | 'live' | 'failed';
          build_logs?: string;
          deployed_at?: string;
        };
        Update: {
          id?: string;
          app_id?: string;
          owner_id?: string;
          deployment_url?: string;
          status?: 'queued' | 'building' | 'live' | 'failed';
          build_logs?: string;
          deployed_at?: string;
        };
      };
      user_activity_logs: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          event_type: 'created' | 'forked' | 'starred' | 'transferred' | 'commented';
          app_id: string | null;
          app_slug: string | null;
          title: string;
          detail: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          username: string;
          event_type: 'created' | 'forked' | 'starred' | 'transferred' | 'commented';
          app_id?: string | null;
          app_slug?: string | null;
          title: string;
          detail?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string;
          event_type?: 'created' | 'forked' | 'starred' | 'transferred' | 'commented';
          app_id?: string | null;
          app_slug?: string | null;
          title?: string;
          detail?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      user_stats_view: {
        Row: {
          user_id: string;
          username: string;
          total_apps: number;
          total_stars: number;
          total_forks: number;
          total_views: number;
        };
      };
      trending_apps_view: {
        Row: Database['public']['Tables']['apps']['Row'] & {
          trending_score: number;
        };
      };
    };
    Functions: {
      increment_app_views: {
        Args: { p_app_id: string };
        Returns: void;
      };
      star_app: {
        Args: { p_app_id: string };
        Returns: void;
      };
      unstar_app: {
        Args: { p_app_id: string };
        Returns: void;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
