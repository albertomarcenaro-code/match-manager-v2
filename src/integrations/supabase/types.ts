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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      invitation_codes: {
        Row: {
          code: string
          created_at: string
          current_uses: number
          id: string
          is_active: boolean
          max_uses: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          current_uses?: number
          id?: string
          is_active?: boolean
          max_uses?: number
        }
        Update: {
          code?: string
          created_at?: string
          current_uses?: number
          id?: string
          is_active?: boolean
          max_uses?: number
        }
        Relationships: []
      }
      matches: {
        Row: {
          away_score: number
          away_team_name: string
          category: string | null
          created_at: string
          group_name: string | null
          home_score: number
          home_team_name: string
          id: string
          is_home_team: boolean
          is_public: boolean
          leva: string | null
          lineup_selection: Json | null
          match_data: Json | null
          match_date: string
          match_time: string | null
          status: string
          team_id: string | null
          tournament_id: string | null
          tournament_label: string | null
          user_id: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          away_score?: number
          away_team_name: string
          category?: string | null
          created_at?: string
          group_name?: string | null
          home_score?: number
          home_team_name: string
          id?: string
          is_home_team?: boolean
          is_public?: boolean
          leva?: string | null
          lineup_selection?: Json | null
          match_data?: Json | null
          match_date?: string
          match_time?: string | null
          status?: string
          team_id?: string | null
          tournament_id?: string | null
          tournament_label?: string | null
          user_id: string
          venue?: string | null
        }
        Update: {
          away_score?: number
          away_team_name?: string
          category?: string | null
          created_at?: string
          group_name?: string | null
          home_score?: number
          home_team_name?: string
          id?: string
          is_home_team?: boolean
          is_public?: boolean
          leva?: string | null
          lineup_selection?: Json | null
          match_data?: Json | null
          match_date?: string
          match_time?: string | null
          status?: string
          team_id?: string | null
          tournament_id?: string | null
          tournament_label?: string | null
          user_id?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          created_at: string
          id: string
          name: string
          number: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          number?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          number?: number | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          category: string | null
          created_at: string
          full_name: string | null
          id: string
          role: string | null
          sports_club: string | null
          team_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: string | null
          sports_club?: string | null
          team_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: string | null
          sports_club?: string | null
          team_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_teams: {
        Row: {
          address: string | null
          category: string | null
          created_at: string
          email: string | null
          fiscal_code: string | null
          id: string
          logo_url: string | null
          name: string
          phone: string | null
          players: NonNullable<Json>
          sdi_code: string | null
          season: string | null
          team_code: string | null
          updated_at: string
          user_id: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          category?: string | null
          created_at?: string
          email?: string | null
          fiscal_code?: string | null
          id?: string
          logo_url?: string | null
          name: string
          phone?: string | null
          players?: NonNullable<Json>
          sdi_code?: string | null
          season?: string | null
          team_code?: string | null
          updated_at?: string
          user_id: string
          vat_number?: string | null
        }
        Update: {
          address?: string | null
          category?: string | null
          created_at?: string
          email?: string | null
          fiscal_code?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          phone?: string | null
          players?: NonNullable<Json>
          sdi_code?: string | null
          season?: string | null
          team_code?: string | null
          updated_at?: string
          user_id?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          birth_date: string | null
          created_at: string
          figc_number: string | null
          fiscal_code: string | null
          full_name: string
          id: string
          jersey_number: number | null
          role: string
          team_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string
          figc_number?: string | null
          fiscal_code?: string | null
          full_name: string
          id?: string
          jersey_number?: number | null
          role?: string
          team_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          figc_number?: string | null
          fiscal_code?: string | null
          full_name?: string
          id?: string
          jersey_number?: number | null
          role?: string
          team_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "saved_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_jersey_numbers: {
        Row: {
          created_at: string
          id: string
          jersey_number: number | null
          player_id: string
          player_name: string
          tournament_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          jersey_number?: number | null
          player_id: string
          player_name: string
          tournament_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          jersey_number?: number | null
          player_id?: string
          player_name?: string
          tournament_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_jersey_numbers_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_matches: {
        Row: {
          away_score: number
          away_team_name: string
          created_at: string
          events: NonNullable<Json>
          home_score: number
          home_team_name: string
          id: string
          match_date: string
          period_scores: NonNullable<Json>
          player_stats: NonNullable<Json>
          tournament_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          away_score?: number
          away_team_name: string
          created_at?: string
          events?: NonNullable<Json>
          home_score?: number
          home_team_name: string
          id?: string
          match_date?: string
          period_scores?: NonNullable<Json>
          player_stats?: NonNullable<Json>
          tournament_id: string
          user_id: string
        }
        Update: {
          away_score?: number
          away_team_name?: string
          created_at?: string
          events?: NonNullable<Json>
          home_score?: number
          home_team_name?: string
          id?: string
          match_date?: string
          period_scores?: NonNullable<Json>
          player_stats?: NonNullable<Json>
          tournament_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_staff: {
        Row: {
          created_at: string
          figc: string
          id: string
          is_dismissed: boolean
          name: string
          role: string
          selected: boolean
          tournament_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          figc?: string
          id?: string
          is_dismissed?: boolean
          name: string
          role?: string
          selected?: boolean
          tournament_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          figc?: string
          id?: string
          is_dismissed?: boolean
          name?: string
          role?: string
          selected?: boolean
          tournament_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_staff_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_public: boolean
          name: string
          players: NonNullable<Json>
          team_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          name: string
          players?: NonNullable<Json>
          team_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          name?: string
          players?: NonNullable<Json>
          team_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_team_joins: {
        Row: {
          id: string
          joined_at: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_team_joins_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "saved_teams"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_team_by_code: {
        Args: { p_code: string }
        Returns: {
          category: string
          id: string
          name: string
          season: string
          team_code: string
        }[]
      }
      lookup_team_by_code: {
        Args: { p_code: string }
        Returns: {
          category: string
          id: string
          name: string
          season: string
          team_code: string
        }[]
      }
      use_invitation_code: { Args: { p_code: string }; Returns: boolean }
      user_team_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      validate_invitation_code: { Args: { p_code: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
