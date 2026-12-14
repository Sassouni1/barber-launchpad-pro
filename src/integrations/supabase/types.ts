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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      access_log: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          device_type: string | null
          event_type: string
          id: string
          ip_address: string | null
          isp: string | null
          metadata: Json | null
          referrer: string | null
          region: string | null
          resource_id: string | null
          resource_type: string | null
          route: string | null
          session_id: string | null
          timezone: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          isp?: string | null
          metadata?: Json | null
          referrer?: string | null
          region?: string | null
          resource_id?: string | null
          resource_type?: string | null
          route?: string | null
          session_id?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          isp?: string | null
          metadata?: Json | null
          referrer?: string | null
          region?: string | null
          resource_id?: string | null
          resource_type?: string | null
          route?: string | null
          session_id?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ad_billing_profiles: {
        Row: {
          auto_recharge_amount_cents: number
          autopay_consent_at: string | null
          autopay_enabled: boolean
          created_at: string
          currency: string
          customer_id: string
          default_payment_method_id: string | null
          stripe_customer_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_recharge_amount_cents?: number
          autopay_consent_at?: string | null
          autopay_enabled?: boolean
          created_at?: string
          currency?: string
          customer_id: string
          default_payment_method_id?: string | null
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Update: {
          auto_recharge_amount_cents?: number
          autopay_consent_at?: string | null
          autopay_enabled?: boolean
          created_at?: string
          currency?: string
          customer_id?: string
          default_payment_method_id?: string | null
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ad_campaign_appointments: {
        Row: {
          booked_at: string
          campaign_id: string
          created_at: string
          customer_id: string
          external_appointment_id: string
          id: string
          provider: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booked_at: string
          campaign_id: string
          created_at?: string
          customer_id: string
          external_appointment_id: string
          id?: string
          provider: string
          status?: string
          updated_at?: string
        }
        Update: {
          booked_at?: string
          campaign_id?: string
          created_at?: string
          customer_id?: string
          external_appointment_id?: string
          id?: string
          provider?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaign_appointments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_campaign_events: {
        Row: {
          campaign_id: string | null
          created_at: string
          customer_id: string
          detail: NonNullable<Json>
          event_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          customer_id: string
          detail?: NonNullable<Json>
          event_type: string
          id?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          customer_id?: string
          detail?: NonNullable<Json>
          event_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaign_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_campaign_metrics_daily: {
        Row: {
          campaign_id: string
          created_at: string
          customer_id: string
          fetched_at: string
          id: string
          metric_date: string
          raw_insight: Json | null
          source_updated_at: string | null
          spend_cents: number
          total_impressions: number
          total_leads: number
          total_reach: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          customer_id: string
          fetched_at?: string
          id?: string
          metric_date: string
          raw_insight?: Json | null
          source_updated_at?: string | null
          spend_cents?: number
          total_impressions?: number
          total_leads?: number
          total_reach?: number
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          customer_id?: string
          fetched_at?: string
          id?: string
          metric_date?: string
          raw_insight?: Json | null
          source_updated_at?: string | null
          spend_cents?: number
          total_impressions?: number
          total_leads?: number
          total_reach?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaign_metrics_daily_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_campaign_templates: {
        Row: {
          active: boolean
          created_at: string
          creative_notes: string | null
          default_daily_budget_cents: number
          id: string
          meta_ad_account_id: string
          name: string
          objective: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          creative_notes?: string | null
          default_daily_budget_cents?: number
          id?: string
          meta_ad_account_id: string
          name: string
          objective?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          creative_notes?: string | null
          default_daily_budget_cents?: number
          id?: string
          meta_ad_account_id?: string
          name?: string
          objective?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaign_templates_meta_ad_account_id_fkey"
            columns: ["meta_ad_account_id"]
            isOneToOne: false
            referencedRelation: "meta_ad_accounts"
            referencedColumns: ["meta_ad_account_id"]
          },
        ]
      }
      ad_campaigns: {
        Row: {
          audience_notes: string | null
          created_at: string
          created_by: string | null
          currency: string
          customer_id: string
          daily_budget_cents: number
          desired_status: string
          funded_cents: number
          id: string
          landing_page_url: string | null
          last_metrics_sync_at: string | null
          last_metrics_sync_attempt_at: string | null
          last_metrics_sync_error: string | null
          launched_at: string | null
          lifetime_budget_cents: number | null
          member_visible: boolean
          meta_ad_account_id: string
          meta_campaign_id: string | null
          meta_campaign_status: string | null
          meta_create_attempt_id: string | null
          meta_create_error: string | null
          meta_create_started_at: string | null
          meta_create_status: string | null
          meta_created_at: string | null
          meta_effective_status: string | null
          meta_linked_at: string | null
          meta_linked_by: string | null
          meta_metrics_30d: Json | null
          meta_page_id: string | null
          meta_status_checked_at: string | null
          name: string
          objective: string
          paused_at: string | null
          platform: string
          spent_cents: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_notes?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id: string
          daily_budget_cents?: number
          desired_status?: string
          funded_cents?: number
          id?: string
          landing_page_url?: string | null
          last_metrics_sync_at?: string | null
          last_metrics_sync_attempt_at?: string | null
          last_metrics_sync_error?: string | null
          launched_at?: string | null
          lifetime_budget_cents?: number | null
          member_visible?: boolean
          meta_ad_account_id: string
          meta_campaign_id?: string | null
          meta_campaign_status?: string | null
          meta_create_attempt_id?: string | null
          meta_create_error?: string | null
          meta_create_started_at?: string | null
          meta_create_status?: string | null
          meta_created_at?: string | null
          meta_effective_status?: string | null
          meta_linked_at?: string | null
          meta_linked_by?: string | null
          meta_metrics_30d?: Json | null
          meta_page_id?: string | null
          meta_status_checked_at?: string | null
          name: string
          objective?: string
          paused_at?: string | null
          platform?: string
          spent_cents?: number
          status?: string
          updated_at?: string
        }
        Update: {
          audience_notes?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string
          daily_budget_cents?: number
          desired_status?: string
          funded_cents?: number
          id?: string
          landing_page_url?: string | null
          last_metrics_sync_at?: string | null
          last_metrics_sync_attempt_at?: string | null
          last_metrics_sync_error?: string | null
          launched_at?: string | null
          lifetime_budget_cents?: number | null
          member_visible?: boolean
          meta_ad_account_id?: string
          meta_campaign_id?: string | null
          meta_campaign_status?: string | null
          meta_create_attempt_id?: string | null
          meta_create_error?: string | null
          meta_create_started_at?: string | null
          meta_create_status?: string | null
          meta_created_at?: string | null
          meta_effective_status?: string | null
          meta_linked_at?: string | null
          meta_linked_by?: string | null
          meta_metrics_30d?: Json | null
          meta_page_id?: string | null
          meta_status_checked_at?: string | null
          name?: string
          objective?: string
          paused_at?: string | null
          platform?: string
          spent_cents?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_campaigns_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_campaigns_meta_ad_account_id_fkey"
            columns: ["meta_ad_account_id"]
            isOneToOne: false
            referencedRelation: "meta_ad_accounts"
            referencedColumns: ["meta_ad_account_id"]
          },
        ]
      }
      ad_payment_transactions: {
        Row: {
          amount_cents: number
          campaign_id: string | null
          completed_at: string | null
          created_at: string
          currency: string
          customer_id: string
          id: string
          idempotency_key: string
          purpose: string
          status: string
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          campaign_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          customer_id: string
          id?: string
          idempotency_key: string
          purpose?: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          campaign_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          customer_id?: string
          id?: string
          idempotency_key?: string
          purpose?: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_payment_transactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_social_connections: {
        Row: {
          connected_at: string | null
          connection_status: string
          created_at: string
          customer_id: string
          facebook_page_id: string | null
          facebook_page_name: string | null
          instagram_business_account_id: string | null
          instagram_skipped_at: string | null
          last_synced_at: string | null
          page_ad_access_checked_at: string | null
          page_ad_access_error: string | null
          page_ad_access_page_id: string | null
          page_ad_access_requested_at: string | null
          page_ad_access_status: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connected_at?: string | null
          connection_status?: string
          created_at?: string
          customer_id: string
          facebook_page_id?: string | null
          facebook_page_name?: string | null
          instagram_business_account_id?: string | null
          instagram_skipped_at?: string | null
          last_synced_at?: string | null
          page_ad_access_checked_at?: string | null
          page_ad_access_error?: string | null
          page_ad_access_page_id?: string | null
          page_ad_access_requested_at?: string | null
          page_ad_access_status?: string
          provider?: string
          updated_at?: string
        }
        Update: {
          connected_at?: string | null
          connection_status?: string
          created_at?: string
          customer_id?: string
          facebook_page_id?: string | null
          facebook_page_name?: string | null
          instagram_business_account_id?: string | null
          instagram_skipped_at?: string | null
          last_synced_at?: string | null
          page_ad_access_checked_at?: string | null
          page_ad_access_error?: string | null
          page_ad_access_page_id?: string | null
          page_ad_access_requested_at?: string | null
          page_ad_access_status?: string
          provider?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_social_connections_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_social_oauth_attempts: {
        Row: {
          created_at: string
          customer_id: string
          state: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          state: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_social_oauth_attempts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_social_tokens: {
        Row: {
          created_at: string
          customer_id: string
          facebook_page_id: string | null
          oauth_state: string | null
          oauth_state_created_at: string | null
          page_access_token: string | null
          provider: string
          scopes: string | null
          updated_at: string
          user_access_token: string | null
          user_token_expires_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          facebook_page_id?: string | null
          oauth_state?: string | null
          oauth_state_created_at?: string | null
          page_access_token?: string | null
          provider?: string
          scopes?: string | null
          updated_at?: string
          user_access_token?: string | null
          user_token_expires_at?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          facebook_page_id?: string | null
          oauth_state?: string | null
          oauth_state_created_at?: string | null
          page_access_token?: string | null
          provider?: string
          scopes?: string | null
          updated_at?: string
          user_access_token?: string | null
          user_token_expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_social_tokens_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_spend_ledger_entries: {
        Row: {
          amount_cents: number
          campaign_id: string
          created_at: string
          created_by: string | null
          customer_id: string
          entry_type: string
          external_reference: string | null
          id: string
          note: string | null
          payment_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          campaign_id: string
          created_at?: string
          created_by?: string | null
          customer_id: string
          entry_type: string
          external_reference?: string | null
          id?: string
          note?: string | null
          payment_transaction_id?: string | null
        }
        Update: {
          amount_cents?: number
          campaign_id?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string
          entry_type?: string
          external_reference?: string | null
          id?: string
          note?: string | null
          payment_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_spend_ledger_entries_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_spend_ledger_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_spend_ledger_entries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_spend_ledger_entries_payment_transaction_id_fkey"
            columns: ["payment_transaction_id"]
            isOneToOne: false
            referencedRelation: "ad_payment_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_admin_audit: {
        Row: {
          action: string
          actor_id: string
          affiliate_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          payment_id: string | null
          referral_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          affiliate_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          payment_id?: string | null
          referral_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          affiliate_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          payment_id?: string | null
          referral_id?: string | null
        }
        Relationships: []
      }
      affiliate_checkout_intents: {
        Row: {
          affiliate_id: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          ip_hash: string | null
          referral_id: string
          stripe_session_id: string | null
          stripe_session_url: string | null
          submitted_email_normalized: string
          submitted_name: string | null
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          ip_hash?: string | null
          referral_id: string
          stripe_session_id?: string | null
          stripe_session_url?: string | null
          submitted_email_normalized: string
          submitted_name?: string | null
          token_hash: string
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          ip_hash?: string | null
          referral_id?: string
          stripe_session_id?: string | null
          stripe_session_url?: string | null
          submitted_email_normalized?: string
          submitted_name?: string | null
          token_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_checkout_intents_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_checkout_intents_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "affiliate_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_commissions: {
        Row: {
          affiliate_id: string
          amount_cents: number
          basis_amount_cents: number | null
          created_at: string
          created_by: string | null
          currency: string
          entry_type: string
          id: string
          livemode: boolean
          note: string | null
          payment_id: string | null
          rate: number | null
          referral_id: string | null
          source: string
          source_event_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount_cents: number
          basis_amount_cents?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          entry_type: string
          id?: string
          livemode?: boolean
          note?: string | null
          payment_id?: string | null
          rate?: number | null
          referral_id?: string | null
          source?: string
          source_event_id?: string | null
          status?: string
        }
        Update: {
          affiliate_id?: string
          amount_cents?: number
          basis_amount_cents?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          entry_type?: string
          id?: string
          livemode?: boolean
          note?: string | null
          payment_id?: string | null
          rate?: number | null
          referral_id?: string | null
          source?: string
          source_event_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "affiliate_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "affiliate_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_intake_rate_limits: {
        Row: {
          attempts: number
          bucket_key: string
          id: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bucket_key: string
          id?: string
          window_started_at?: string
        }
        Update: {
          attempts?: number
          bucket_key?: string
          id?: string
          window_started_at?: string
        }
        Relationships: []
      }
      affiliate_payments: {
        Row: {
          affiliate_id: string | null
          created_at: string
          currency: string
          customer_email_normalized: string | null
          disputed: boolean
          eligible_amount_cents: number
          gross_amount_cents: number
          id: string
          livemode: boolean
          matched_by: string | null
          matched_by_admin: string | null
          paid_at: string
          price_id: string | null
          referral_id: string | null
          refunded_amount_cents: number
          stripe_customer_id: string | null
          stripe_object_id: string
          stripe_object_type: string
          stripe_payment_intent_id: string | null
          updated_at: string
          member_access_payment_exclusion: string | null
        }
        ComputedFields: "member_access_payment_exclusion"
        Insert: {
          affiliate_id?: string | null
          created_at?: string
          currency: string
          customer_email_normalized?: string | null
          disputed?: boolean
          eligible_amount_cents: number
          gross_amount_cents: number
          id?: string
          livemode: boolean
          matched_by?: string | null
          matched_by_admin?: string | null
          paid_at: string
          price_id?: string | null
          referral_id?: string | null
          refunded_amount_cents?: number
          stripe_customer_id?: string | null
          stripe_object_id: string
          stripe_object_type: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_id?: string | null
          created_at?: string
          currency?: string
          customer_email_normalized?: string | null
          disputed?: boolean
          eligible_amount_cents?: number
          gross_amount_cents?: number
          id?: string
          livemode?: boolean
          matched_by?: string | null
          matched_by_admin?: string | null
          paid_at?: string
          price_id?: string | null
          referral_id?: string | null
          refunded_amount_cents?: number
          stripe_customer_id?: string | null
          stripe_object_id?: string
          stripe_object_type?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payments_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_payments_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "affiliate_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payout_accounts: {
        Row: {
          account_type: string | null
          affiliate_id: string
          charges_enabled: boolean
          checked_at: string | null
          country: string | null
          created_at: string
          currently_due: NonNullable<Json>
          default_currency: string | null
          details_submitted: boolean
          disabled_reason: string | null
          eligible: boolean
          external_account_bank_name: string | null
          external_account_last4: string | null
          id: string
          ineligible_reason: string | null
          payouts_enabled: boolean
          pending_verification: NonNullable<Json>
          source: string
          stripe_account_id: string
          transfers_capability: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          affiliate_id: string
          charges_enabled?: boolean
          checked_at?: string | null
          country?: string | null
          created_at?: string
          currently_due?: NonNullable<Json>
          default_currency?: string | null
          details_submitted?: boolean
          disabled_reason?: string | null
          eligible?: boolean
          external_account_bank_name?: string | null
          external_account_last4?: string | null
          id?: string
          ineligible_reason?: string | null
          payouts_enabled?: boolean
          pending_verification?: NonNullable<Json>
          source?: string
          stripe_account_id: string
          transfers_capability?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: string | null
          affiliate_id?: string
          charges_enabled?: boolean
          checked_at?: string | null
          country?: string | null
          created_at?: string
          currently_due?: NonNullable<Json>
          default_currency?: string | null
          details_submitted?: boolean
          disabled_reason?: string | null
          eligible?: boolean
          external_account_bank_name?: string | null
          external_account_last4?: string | null
          id?: string
          ineligible_reason?: string | null
          payouts_enabled?: boolean
          pending_verification?: NonNullable<Json>
          source?: string
          stripe_account_id?: string
          transfers_capability?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payout_accounts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: true
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payout_events: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          event_type: string
          id: string
          livemode: boolean
          stripe_account_id: string | null
          stripe_event_id: string
          stripe_payout_id: string | null
          stripe_transfer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          id?: string
          livemode?: boolean
          stripe_account_id?: string | null
          stripe_event_id: string
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          livemode?: boolean
          stripe_account_id?: string | null
          stripe_event_id?: string
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
        }
        Relationships: []
      }
      affiliate_payouts: {
        Row: {
          affiliate_id: string
          amount_cents: number
          created_at: string
          currency: string
          external_reference: string | null
          id: string
          method: string | null
          note: string | null
          paid_at: string
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount_cents: number
          created_at?: string
          currency?: string
          external_reference?: string | null
          id?: string
          method?: string | null
          note?: string | null
          paid_at?: string
          recorded_by: string
        }
        Update: {
          affiliate_id?: string
          amount_cents?: number
          created_at?: string
          currency?: string
          external_reference?: string | null
          id?: string
          method?: string | null
          note?: string | null
          paid_at?: string
          recorded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_pending_adjustments: {
        Row: {
          created_at: string
          disputed: boolean
          livemode: boolean
          payment_intent_id: string
          refunded_amount_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disputed?: boolean
          livemode?: boolean
          payment_intent_id: string
          refunded_amount_cents?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          disputed?: boolean
          livemode?: boolean
          payment_intent_id?: string
          refunded_amount_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_referrals: {
        Row: {
          affiliate_id: string
          booking_confirmed_at: string | null
          booking_source: string | null
          created_at: string
          first_seen_at: string
          id: string
          intent: string | null
          ip_hash: string | null
          last_seen_at: string
          lead_email: string
          lead_email_normalized: string
          lead_name: string | null
          lead_phone: string | null
          lead_phone_normalized: string | null
          link_type: string
          status: string
          token_hash: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          booking_confirmed_at?: string | null
          booking_source?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          intent?: string | null
          ip_hash?: string | null
          last_seen_at?: string
          lead_email: string
          lead_email_normalized: string
          lead_name?: string | null
          lead_phone?: string | null
          lead_phone_normalized?: string | null
          link_type: string
          status?: string
          token_hash: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          affiliate_id?: string
          booking_confirmed_at?: string | null
          booking_source?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          intent?: string | null
          ip_hash?: string | null
          last_seen_at?: string
          lead_email?: string
          lead_email_normalized?: string
          lead_name?: string | null
          lead_phone?: string | null
          lead_phone_normalized?: string | null
          link_type?: string
          status?: string
          token_hash?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      affiliate_transfers: {
        Row: {
          affiliate_id: string
          amount_cents: number
          attempts: number
          blocked_kind: string | null
          commission_id: string
          created_at: string
          currency: string
          destination_account_id: string | null
          failure_code: string | null
          failure_message: string | null
          hold_basis_at: string | null
          id: string
          idempotency_key: string
          livemode: boolean
          locked_at: string | null
          locked_by: string | null
          needs_reconciliation: boolean
          next_attempt_at: string
          payout_arrival_at: string | null
          payout_status: string | null
          reconciliation_note: string | null
          release_after: string
          sent_at: string | null
          status: string
          stripe_destination_payment_id: string | null
          stripe_payout_id: string | null
          stripe_transfer_id: string | null
          transfer_group: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount_cents: number
          attempts?: number
          blocked_kind?: string | null
          commission_id: string
          created_at?: string
          currency?: string
          destination_account_id?: string | null
          failure_code?: string | null
          failure_message?: string | null
          hold_basis_at?: string | null
          id?: string
          idempotency_key: string
          livemode?: boolean
          locked_at?: string | null
          locked_by?: string | null
          needs_reconciliation?: boolean
          next_attempt_at?: string
          payout_arrival_at?: string | null
          payout_status?: string | null
          reconciliation_note?: string | null
          release_after?: string
          sent_at?: string | null
          status?: string
          stripe_destination_payment_id?: string | null
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
          transfer_group?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          amount_cents?: number
          attempts?: number
          blocked_kind?: string | null
          commission_id?: string
          created_at?: string
          currency?: string
          destination_account_id?: string | null
          failure_code?: string | null
          failure_message?: string | null
          hold_basis_at?: string | null
          id?: string
          idempotency_key?: string
          livemode?: boolean
          locked_at?: string | null
          locked_by?: string | null
          needs_reconciliation?: boolean
          next_attempt_at?: string
          payout_arrival_at?: string | null
          payout_status?: string | null
          reconciliation_note?: string | null
          release_after?: string
          sent_at?: string | null
          status?: string
          stripe_destination_payment_id?: string | null
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
          transfer_group?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_transfers_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_transfers_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: true
            referencedRelation: "affiliate_commissions"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_webhook_events: {
        Row: {
          attempts: number
          claimed_at: string
          completed_at: string | null
          event_id: string
          event_type: string
          last_error: string | null
          livemode: boolean
          payload_digest: string | null
          processed_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string
          completed_at?: string | null
          event_id: string
          event_type: string
          last_error?: string | null
          livemode: boolean
          payload_digest?: string | null
          processed_at?: string
          status?: string
        }
        Update: {
          attempts?: number
          claimed_at?: string
          completed_at?: string | null
          event_id?: string
          event_type?: string
          last_error?: string | null
          livemode?: boolean
          payload_digest?: string | null
          processed_at?: string
          status?: string
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          code: string
          commission_rate: number
          contact_email: string | null
          created_at: string
          display_name: string | null
          external_only: boolean
          id: string
          status: string
          suspended_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          commission_rate?: number
          contact_email?: string | null
          created_at?: string
          display_name?: string | null
          external_only?: boolean
          id?: string
          status?: string
          suspended_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          commission_rate?: number
          contact_email?: string | null
          created_at?: string
          display_name?: string | null
          external_only?: boolean
          id?: string
          status?: string
          suspended_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aion_conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aion_generated_images: {
        Row: {
          conversation_id: string | null
          created_at: string
          enhanced_prompt: string | null
          height: number | null
          id: string
          model: string
          prompt: string
          provider: string
          public_url: string
          storage_path: string
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          enhanced_prompt?: string | null
          height?: number | null
          id?: string
          model: string
          prompt: string
          provider: string
          public_url: string
          storage_path: string
          user_id: string
          width?: number | null
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          enhanced_prompt?: string | null
          height?: number | null
          id?: string
          model?: string
          prompt?: string
          provider?: string
          public_url?: string
          storage_path?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "aion_generated_images_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "aion_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      aion_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          message_type: string
          metadata: NonNullable<Json>
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          message_type?: string
          metadata?: NonNullable<Json>
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          message_type?: string
          metadata?: NonNullable<Json>
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "aion_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "aion_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      app_secrets: {
        Row: {
          created_at: string
          id: string
          secret_value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          secret_value: string
        }
        Update: {
          created_at?: string
          id?: string
          secret_value?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      appointment_practice_calls: {
        Row: {
          difficulty: string
          ended_at: string | null
          id: string
          started_at: string
          status: string
          transcript: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          difficulty: string
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
          transcript?: NonNullable<Json>
          user_id: string
        }
        Update: {
          difficulty?: string
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
          transcript?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      barber_launch_payment_links: {
        Row: {
          active: boolean
          amount_cents: number
          created_at: string
          currency: string
          display_name: string
          id: string
          payment_method_types: string[]
          recurring_interval: string | null
          recurring_interval_count: number | null
          stripe_account_id: string
          stripe_payment_link_id: string | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          template_key: string
          updated_at: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_cents: number
          created_at?: string
          currency?: string
          display_name: string
          id?: string
          payment_method_types?: string[]
          recurring_interval?: string | null
          recurring_interval_count?: number | null
          stripe_account_id: string
          stripe_payment_link_id?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          template_key: string
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          amount_cents?: number
          created_at?: string
          currency?: string
          display_name?: string
          id?: string
          payment_method_types?: string[]
          recurring_interval?: string | null
          recurring_interval_count?: number | null
          stripe_account_id?: string
          stripe_payment_link_id?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          template_key?: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "barber_launch_payment_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      barber_launch_stripe_accounts: {
        Row: {
          charges_enabled: boolean
          created_at: string
          details_submitted: boolean
          id: string
          onboarding_started_at: string | null
          payouts_enabled: boolean
          stripe_account_id: string
          synced_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          id?: string
          onboarding_started_at?: string | null
          payouts_enabled?: boolean
          stripe_account_id: string
          synced_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          id?: string
          onboarding_started_at?: string | null
          payouts_enabled?: boolean
          stripe_account_id?: string
          synced_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "barber_launch_stripe_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_cards: {
        Row: {
          booking_url: string
          business_name: string
          created_at: string
          email: string | null
          first_name: string | null
          gallery_url: string
          google_review_url: string | null
          hero_image_url: string | null
          id: string
          instagram_handle: string | null
          last_name: string | null
          logo_url: string | null
          phone: string | null
          short_code: string
          title: string
          updated_at: string
          user_id: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          booking_url?: string
          business_name?: string
          created_at?: string
          email?: string | null
          first_name?: string | null
          gallery_url?: string
          google_review_url?: string | null
          hero_image_url?: string | null
          id?: string
          instagram_handle?: string | null
          last_name?: string | null
          logo_url?: string | null
          phone?: string | null
          short_code: string
          title?: string
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          booking_url?: string
          business_name?: string
          created_at?: string
          email?: string | null
          first_name?: string | null
          gallery_url?: string
          google_review_url?: string | null
          hero_image_url?: string | null
          id?: string
          instagram_handle?: string | null
          last_name?: string | null
          logo_url?: string | null
          phone?: string | null
          short_code?: string
          title?: string
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      buyer_shipping_notification_channels: {
        Row: {
          attempts: number
          channel: string
          created_at: string
          id: string
          notification_id: string
          order_id: string
          provider_message_id: string | null
          reason: string | null
          recipient_hint: string | null
          status: string
          tracking_keys: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          created_at?: string
          id?: string
          notification_id: string
          order_id: string
          provider_message_id?: string | null
          reason?: string | null
          recipient_hint?: string | null
          status: string
          tracking_keys?: string[]
          updated_at?: string
        }
        Update: {
          attempts?: number
          channel?: string
          created_at?: string
          id?: string
          notification_id?: string
          order_id?: string
          provider_message_id?: string | null
          reason?: string | null
          recipient_hint?: string | null
          status?: string
          tracking_keys?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_shipping_notification_channels_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "buyer_shipping_notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_shipping_notification_channels_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_shipping_notifications: {
        Row: {
          attempts: number
          claimed_at: string | null
          created_at: string
          due_at: string
          id: string
          new_keys: string[]
          order_id: string
          reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          due_at?: string
          id?: string
          new_keys?: string[]
          order_id: string
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          due_at?: string
          id?: string
          new_keys?: string[]
          order_id?: string
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_shipping_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      card_scans: {
        Row: {
          card_id: string
          created_at: string
          id: string
          scanned_at: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          id?: string
          scanned_at?: string
          source?: string
          user_id: string
        }
        Update: {
          card_id?: string
          created_at?: string
          id?: string
          scanned_at?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      certificate_layouts: {
        Row: {
          course_id: string
          created_at: string
          date_color: string
          date_font_family: string
          date_font_size: number
          date_x: number
          date_y: number
          id: string
          name_color: string
          name_font_size: number
          name_max_width: number
          name_min_font_size: number
          name_x: number
          name_y: number
          template_path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          date_color?: string
          date_font_family?: string
          date_font_size?: number
          date_x?: number
          date_y?: number
          id?: string
          name_color?: string
          name_font_size?: number
          name_max_width?: number
          name_min_font_size?: number
          name_x?: number
          name_y?: number
          template_path?: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          date_color?: string
          date_font_family?: string
          date_font_size?: number
          date_x?: number
          date_y?: number
          id?: string
          name_color?: string
          name_font_size?: number
          name_max_width?: number
          name_min_font_size?: number
          name_x?: number
          name_y?: number
          template_path?: string
          updated_at?: string
        }
        Relationships: []
      }
      certification_fulfillment_requests: {
        Row: {
          actual_total_cost: number | null
          address_line1: string
          address_line2: string | null
          admin_note: string | null
          certificate_name: string
          certificate_url: string | null
          certification_id: string | null
          certification_photo_id: string | null
          city: string
          country_code: string
          course_id: string
          created_at: string
          estimated_base_cost: number | null
          estimated_shipping_cost: number | null
          estimated_tax: number | null
          id: string
          phone: string
          postal_code: string
          provider: string | null
          provider_order_id: string | null
          provider_order_status: string | null
          provider_variant_id: string | null
          recipient_name: string
          state: string
          status: string
          tracking_url: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_total_cost?: number | null
          address_line1: string
          address_line2?: string | null
          admin_note?: string | null
          certificate_name: string
          certificate_url?: string | null
          certification_id?: string | null
          certification_photo_id?: string | null
          city: string
          country_code?: string
          course_id: string
          created_at?: string
          estimated_base_cost?: number | null
          estimated_shipping_cost?: number | null
          estimated_tax?: number | null
          id?: string
          phone: string
          postal_code: string
          provider?: string | null
          provider_order_id?: string | null
          provider_order_status?: string | null
          provider_variant_id?: string | null
          recipient_name: string
          state: string
          status?: string
          tracking_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_total_cost?: number | null
          address_line1?: string
          address_line2?: string | null
          admin_note?: string | null
          certificate_name?: string
          certificate_url?: string | null
          certification_id?: string | null
          certification_photo_id?: string | null
          city?: string
          country_code?: string
          course_id?: string
          created_at?: string
          estimated_base_cost?: number | null
          estimated_shipping_cost?: number | null
          estimated_tax?: number | null
          id?: string
          phone?: string
          postal_code?: string
          provider?: string | null
          provider_order_id?: string | null
          provider_order_status?: string | null
          provider_variant_id?: string | null
          recipient_name?: string
          state?: string
          status?: string
          tracking_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_fulfillment_requests_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_fulfillment_requests_certification_photo_id_fkey"
            columns: ["certification_photo_id"]
            isOneToOne: false
            referencedRelation: "certification_photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_fulfillment_requests_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_install_alert_claims: {
        Row: {
          claimed_at: string
          course_id: string
          status: string
          submission_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          course_id: string
          status?: string
          submission_id: string
          user_id: string
        }
        Update: {
          claimed_at?: string
          course_id?: string
          status?: string
          submission_id?: string
          user_id?: string
        }
        Relationships: []
      }
      certification_photos: {
        Row: {
          admin_note: string | null
          approved: boolean
          approved_at: string | null
          course_id: string
          created_at: string
          file_name: string
          file_url: string
          id: string
          photo_type: string
          uploaded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          approved?: boolean
          approved_at?: string | null
          course_id: string
          created_at?: string
          file_name: string
          file_url: string
          id?: string
          photo_type?: string
          uploaded_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          approved?: boolean
          approved_at?: string | null
          course_id?: string
          created_at?: string
          file_name?: string
          file_url?: string
          id?: string
          photo_type?: string
          uploaded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_photos_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      certifications: {
        Row: {
          certificate_name: string
          certificate_url: string | null
          certification_version: number
          course_id: string
          created_at: string
          downloaded_at: string | null
          id: string
          issued_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_name: string
          certificate_url?: string | null
          certification_version?: number
          course_id: string
          created_at?: string
          downloaded_at?: string | null
          id?: string
          issued_at?: string
          user_id: string
        }
        Update: {
          certificate_name?: string
          certificate_url?: string | null
          certification_version?: number
          course_id?: string
          created_at?: string
          downloaded_at?: string | null
          id?: string
          issued_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certifications_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      color_ring_orders: {
        Row: {
          amount_cents: number
          amount_paid_cents: number | null
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          created_at: string
          currency: string
          fulfilled_at: string | null
          fulfillment_status: string
          id: string
          livemode: boolean | null
          paid_at: string | null
          product_name: string
          quantity: number
          ship_address_1: string
          ship_address_2: string
          ship_city: string
          ship_country: string
          ship_state: string
          ship_zip: string
          status: string
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          tracking_number: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          amount_paid_cents?: number | null
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          created_at?: string
          currency?: string
          fulfilled_at?: string | null
          fulfillment_status?: string
          id?: string
          livemode?: boolean | null
          paid_at?: string | null
          product_name?: string
          quantity?: number
          ship_address_1: string
          ship_address_2?: string
          ship_city: string
          ship_country?: string
          ship_state: string
          ship_zip: string
          status?: string
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          tracking_number?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          amount_paid_cents?: number | null
          buyer_email?: string
          buyer_name?: string
          buyer_phone?: string
          created_at?: string
          currency?: string
          fulfilled_at?: string | null
          fulfillment_status?: string
          id?: string
          livemode?: boolean | null
          paid_at?: string | null
          product_name?: string
          quantity?: number
          ship_address_1?: string
          ship_address_2?: string
          ship_city?: string
          ship_country?: string
          ship_state?: string
          ship_zip?: string
          status?: string
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          tracking_number?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      content_submissions: {
        Row: {
          affiliate_id: string | null
          commission_id: string | null
          consent_subject_permission: boolean
          consent_use_content: boolean
          created_at: string
          file_paths: string[]
          id: string
          kind: string
          note: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reward_cents: number | null
          status: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id?: string | null
          commission_id?: string | null
          consent_subject_permission?: boolean
          consent_use_content?: boolean
          created_at?: string
          file_paths?: string[]
          id?: string
          kind: string
          note?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_cents?: number | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          affiliate_id?: string | null
          commission_id?: string | null
          consent_subject_permission?: boolean
          consent_use_content?: boolean
          created_at?: string
          file_paths?: string[]
          id?: string
          kind?: string
          note?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_cents?: number | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_submissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_submissions_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: true
            referencedRelation: "affiliate_commissions"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_published: boolean
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      custom_hair_system_request_deliveries: {
        Row: {
          attempts: number
          channel: string
          last_error: string | null
          provider_message_id: string | null
          request_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          last_error?: string | null
          provider_message_id?: string | null
          request_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          channel?: string
          last_error?: string | null
          provider_message_id?: string | null
          request_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_hair_system_request_deliveries_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "custom_hair_system_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_hair_system_requests: {
        Row: {
          admin_notes: string | null
          base_details: string | null
          color: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          curl_or_wave: string | null
          description: string
          hair_length: string | null
          id: string
          needed_by: string | null
          request_type: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          base_details?: string | null
          color?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          curl_or_wave?: string | null
          description: string
          hair_length?: string | null
          id?: string
          needed_by?: string | null
          request_type: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          base_details?: string | null
          color?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          curl_or_wave?: string | null
          description?: string
          hair_length?: string | null
          id?: string
          needed_by?: string | null
          request_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dashboard_feedback: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          topic: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          topic: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          topic?: string
          user_id?: string
        }
        Relationships: []
      }
      directory_photos: {
        Row: {
          caption: string | null
          created_at: string
          file_path: string
          file_url: string
          id: string
          is_hero: boolean
          is_proof: boolean
          listing_id: string | null
          order_index: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          file_path: string
          file_url: string
          id?: string
          is_hero?: boolean
          is_proof?: boolean
          listing_id?: string | null
          order_index?: number
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          file_path?: string
          file_url?: string
          id?: string
          is_hero?: boolean
          is_proof?: boolean
          listing_id?: string | null
          order_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "directory_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "specialist_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      dynamic_todo_items: {
        Row: {
          created_at: string
          id: string
          is_important: boolean
          list_id: string
          module_id: string | null
          order_index: number
          section_title: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_important?: boolean
          list_id: string
          module_id?: string | null
          order_index?: number
          section_title?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          is_important?: boolean
          list_id?: string
          module_id?: string | null
          order_index?: number
          section_title?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "dynamic_todo_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "dynamic_todo_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dynamic_todo_items_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      dynamic_todo_lists: {
        Row: {
          created_at: string
          due_days: number | null
          id: string
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_days?: number | null
          id?: string
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          due_days?: number | null
          id?: string
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      ghl_oauth_tokens: {
        Row: {
          access_token_id: string
          created_at: string
          expires_at: string
          id: string
          location_id: string
          location_name: string
          organization_id: string | null
          refresh_token_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token_id: string
          created_at?: string
          expires_at: string
          id?: string
          location_id: string
          location_name?: string
          organization_id?: string | null
          refresh_token_id: string
          updated_at?: string
        }
        Update: {
          access_token_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          location_id?: string
          location_name?: string
          organization_id?: string | null
          refresh_token_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ghl_oauth_tokens_access_token_id_fkey"
            columns: ["access_token_id"]
            isOneToOne: false
            referencedRelation: "app_secrets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ghl_oauth_tokens_refresh_token_id_fkey"
            columns: ["refresh_token_id"]
            isOneToOne: false
            referencedRelation: "app_secrets"
            referencedColumns: ["id"]
          },
        ]
      }
      group_calls: {
        Row: {
          call_ampm: string
          call_hour: number
          call_minute: number
          call_timezone: string
          created_at: string
          day_of_week: string
          id: string
          is_active: boolean
          notes: string | null
          order_index: number
          time_label: string
          title: string
          updated_at: string
          zoom_link: string
        }
        ComputedFields: never
        Insert: {
          call_ampm?: string
          call_hour?: number
          call_minute?: number
          call_timezone?: string
          created_at?: string
          day_of_week: string
          id?: string
          is_active?: boolean
          notes?: string | null
          order_index?: number
          time_label: string
          title: string
          updated_at?: string
          zoom_link: string
        }
        Update: {
          call_ampm?: string
          call_hour?: number
          call_minute?: number
          call_timezone?: string
          created_at?: string
          day_of_week?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          order_index?: number
          time_label?: string
          title?: string
          updated_at?: string
          zoom_link?: string
        }
        Relationships: []
      }
      hair_system_checkout_drafts: {
        Row: {
          base_details: NonNullable<Json>
          created_at: string
          customer_email: string
          customer_name: string | null
          id: string
          paid_at: string | null
          save_card: boolean
          shipping_speed: string | null
          status: string
          stripe_checkout_session_id: string | null
          systems: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          base_details?: NonNullable<Json>
          created_at?: string
          customer_email: string
          customer_name?: string | null
          id?: string
          paid_at?: string | null
          save_card?: boolean
          shipping_speed?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          systems?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          base_details?: NonNullable<Json>
          created_at?: string
          customer_email?: string
          customer_name?: string | null
          id?: string
          paid_at?: string | null
          save_card?: boolean
          shipping_speed?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          systems?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hair_system_kit_activation: {
        Row: {
          activation_cutoff: string
          enabled: boolean
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          activation_cutoff?: string
          enabled?: boolean
          singleton?: boolean
        }
        Update: {
          activation_cutoff?: string
          enabled?: boolean
          singleton?: boolean
        }
        Relationships: []
      }
      hair_system_kit_deliveries: {
        Row: {
          completed_at: string | null
          entitlement_key: string | null
          ghl_order_id: string | null
          id: string
          location_id: string
          message_id: string | null
          order_id: string
          reason: string | null
          reserved_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          entitlement_key?: string | null
          ghl_order_id?: string | null
          id?: string
          location_id: string
          message_id?: string | null
          order_id: string
          reason?: string | null
          reserved_at?: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          entitlement_key?: string | null
          ghl_order_id?: string | null
          id?: string
          location_id?: string
          message_id?: string | null
          order_id?: string
          reason?: string | null
          reserved_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "hair_system_kit_deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_system_kit_manual_recoveries: {
        Row: {
          admin_id: string
          completed_at: string | null
          created_at: string
          email_key: string | null
          id: string
          identity_key: string
          phone_key: string | null
          preview_facts: NonNullable<Json>
          request_key: string
          status: string
          supplier_message_id: string | null
          supplier_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          completed_at?: string | null
          created_at?: string
          email_key?: never
          id?: string
          identity_key: string
          phone_key?: never
          preview_facts: NonNullable<Json>
          request_key: string
          status?: string
          supplier_message_id?: string | null
          supplier_order_id?: string | null
        }
        Update: {
          admin_id?: string
          completed_at?: string | null
          created_at?: string
          email_key?: never
          id?: string
          identity_key?: string
          phone_key?: never
          preview_facts?: NonNullable<Json>
          request_key?: string
          status?: string
          supplier_message_id?: string | null
          supplier_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hair_system_kit_manual_recoveries_supplier_order_id_fkey"
            columns: ["supplier_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_system_manual_individual_claims: {
        Row: {
          admin_id: string
          completed_at: string | null
          created_at: string
          fingerprint: string
          id: string
          preview_facts: NonNullable<Json>
          repeat_of_order_id: string | null
          request_key: string
          status: string
          supplier_message_id: string | null
          supplier_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          completed_at?: string | null
          created_at?: string
          fingerprint: string
          id?: string
          preview_facts: NonNullable<Json>
          repeat_of_order_id?: string | null
          request_key: string
          status?: string
          supplier_message_id?: string | null
          supplier_order_id?: string | null
        }
        Update: {
          admin_id?: string
          completed_at?: string | null
          created_at?: string
          fingerprint?: string
          id?: string
          preview_facts?: NonNullable<Json>
          repeat_of_order_id?: string | null
          request_key?: string
          status?: string
          supplier_message_id?: string | null
          supplier_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hair_system_manual_individual_claims_repeat_of_order_id_fkey"
            columns: ["repeat_of_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hair_system_manual_individual_claims_supplier_order_id_fkey"
            columns: ["supplier_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_system_test_drafts: {
        Row: {
          admin_user_id: string
          base_details: NonNullable<Json>
          created_at: string
          customer_email: string
          customer_name: string | null
          id: string
          paid_at: string | null
          shipping_speed: string
          status: string
          stripe_checkout_session_id: string | null
          systems: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          base_details?: NonNullable<Json>
          created_at?: string
          customer_email: string
          customer_name?: string | null
          id?: string
          paid_at?: string | null
          shipping_speed: string
          status?: string
          stripe_checkout_session_id?: string | null
          systems?: NonNullable<Json>
        }
        Update: {
          admin_user_id?: string
          base_details?: NonNullable<Json>
          created_at?: string
          customer_email?: string
          customer_name?: string | null
          id?: string
          paid_at?: string | null
          shipping_speed?: string
          status?: string
          stripe_checkout_session_id?: string | null
          systems?: NonNullable<Json>
        }
        Relationships: []
      }
      hair_system_test_notifications: {
        Row: {
          body: string
          channel: string
          created_at: string
          id: string
          intended_recipient: string
          outbound_calls: number
          status: string
          stripe_checkout_session_id: string
          subject: string | null
          test_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          channel: string
          created_at?: string
          id?: string
          intended_recipient: string
          outbound_calls?: number
          status?: string
          stripe_checkout_session_id: string
          subject?: string | null
          test_order_id?: string | null
        }
        Update: {
          body?: string
          channel?: string
          created_at?: string
          id?: string
          intended_recipient?: string
          outbound_calls?: number
          status?: string
          stripe_checkout_session_id?: string
          subject?: string | null
          test_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hair_system_test_notifications_test_order_id_fkey"
            columns: ["test_order_id"]
            isOneToOne: false
            referencedRelation: "hair_system_test_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_system_test_orders: {
        Row: {
          amount_total_minor: number | null
          created_at: string
          currency: string | null
          customer_email: string
          customer_name: string | null
          draft_id: string
          id: string
          order_details: NonNullable<Json>
          receipt: Json | null
          stripe_checkout_session_id: string
          system_index: number
        }
        ComputedFields: never
        Insert: {
          amount_total_minor?: number | null
          created_at?: string
          currency?: string | null
          customer_email: string
          customer_name?: string | null
          draft_id: string
          id?: string
          order_details: NonNullable<Json>
          receipt?: Json | null
          stripe_checkout_session_id: string
          system_index: number
        }
        Update: {
          amount_total_minor?: number | null
          created_at?: string
          currency?: string | null
          customer_email?: string
          customer_name?: string | null
          draft_id?: string
          id?: string
          order_details?: NonNullable<Json>
          receipt?: Json | null
          stripe_checkout_session_id?: string
          system_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "hair_system_test_orders_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "hair_system_test_drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      hair_system_test_webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_id: string
          event_type: string
          livemode: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event_id: string
          event_type: string
          livemode: boolean
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event_id?: string
          event_type?: string
          livemode?: boolean
          status?: string
        }
        Relationships: []
      }
      hair_system_webhook_attempts: {
        Row: {
          event_id: string | null
          event_type: string | null
          id: string
          outcome: string
          received_at: string
          signature_header_present: boolean
          signature_valid: boolean
          timestamp_skew_seconds: number | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          event_id?: string | null
          event_type?: string | null
          id?: string
          outcome: string
          received_at?: string
          signature_header_present: boolean
          signature_valid: boolean
          timestamp_skew_seconds?: number | null
          user_agent?: string | null
        }
        Update: {
          event_id?: string | null
          event_type?: string | null
          id?: string
          outcome?: string
          received_at?: string
          signature_header_present?: boolean
          signature_valid?: boolean
          timestamp_skew_seconds?: number | null
          user_agent?: string | null
        }
        Relationships: []
      }
      hair_system_webhook_events: {
        Row: {
          created_at: string
          event_id: string
          event_type: string
          livemode: boolean
          payload_digest: string | null
          processed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          event_type: string
          livemode?: boolean
          payload_digest?: string | null
          processed_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          event_type?: string
          livemode?: boolean
          payload_digest?: string | null
          processed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      homework_files: {
        Row: {
          created_at: string
          file_name: string
          file_type: string | null
          file_url: string
          id: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_type?: string | null
          file_url: string
          id?: string
          submission_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_files_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "homework_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      homework_submissions: {
        Row: {
          checklist_completed: boolean
          created_at: string
          id: string
          module_id: string
          submitted_at: string
          text_response: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checklist_completed?: boolean
          created_at?: string
          id?: string
          module_id: string
          submitted_at?: string
          text_response?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          checklist_completed?: boolean
          created_at?: string
          id?: string
          module_id?: string
          submitted_at?: string
          text_response?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_submissions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_cron_tokens: {
        Row: {
          created_at: string
          name: string
          token: string
          token_sha256: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          token: string
          token_sha256: string
        }
        Update: {
          created_at?: string
          name?: string
          token?: string
          token_sha256?: string
        }
        Relationships: []
      }
      lessons: {
        Row: {
          created_at: string
          description: string | null
          duration: string | null
          has_download: boolean
          has_homework: boolean
          has_quiz: boolean
          id: string
          module_id: string
          order_index: number
          title: string
          type: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          duration?: string | null
          has_download?: boolean
          has_homework?: boolean
          has_quiz?: boolean
          id?: string
          module_id: string
          order_index?: number
          title: string
          type?: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          duration?: string | null
          has_download?: boolean
          has_homework?: boolean
          has_quiz?: boolean
          id?: string
          module_id?: string
          order_index?: number
          title?: string
          type?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_order_buyer_recipients: {
        Row: {
          created_at: string
          ghl_contact_id: string
          order_id: string
          profile_id: string
          verification_source: string
          verified_at: string
          verified_email: string
          verified_name: string
          verified_phone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ghl_contact_id: string
          order_id: string
          profile_id: string
          verification_source: string
          verified_at: string
          verified_email: string
          verified_name: string
          verified_phone: string
        }
        Update: {
          created_at?: string
          ghl_contact_id?: string
          order_id?: string
          profile_id?: string
          verification_source?: string
          verified_at?: string
          verified_email?: string
          verified_name?: string
          verified_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "manual_order_buyer_recipients_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_audience_settings: {
        Row: {
          created_at: string
          id: string
          target_age_range: string
          target_ethnicities: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          target_age_range?: string
          target_ethnicities?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          target_age_range?: string
          target_ethnicities?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      marketing_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          public_url: string
          storage_path: string
          user_id: string
          variation_type: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          public_url: string
          storage_path: string
          user_id: string
          variation_type: string
          website_url?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          public_url?: string
          storage_path?: string
          user_id?: string
          variation_type?: string
          website_url?: string | null
        }
        Relationships: []
      }
      member_access_events: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          details: NonNullable<Json>
          email_normalized: string | null
          grant_id: string | null
          id: string
          reason: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          details?: NonNullable<Json>
          email_normalized?: string | null
          grant_id?: string | null
          id?: string
          reason?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          details?: NonNullable<Json>
          email_normalized?: string | null
          grant_id?: string | null
          id?: string
          reason?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      member_access_evidence: {
        Row: {
          amount_cents: number | null
          amount_refunded_cents: number
          audited_at: string
          currency: string | null
          description: string | null
          disputed: boolean
          email_normalized: string | null
          evidence_ref: string
          exclusion_reason: string | null
          id: string
          livemode: boolean
          paid_at: string | null
          qualifies: boolean
          source: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          amount_refunded_cents?: number
          audited_at?: string
          currency?: string | null
          description?: string | null
          disputed?: boolean
          email_normalized?: string | null
          evidence_ref: string
          exclusion_reason?: string | null
          id?: string
          livemode?: boolean
          paid_at?: string | null
          qualifies?: boolean
          source: string
        }
        Update: {
          amount_cents?: number | null
          amount_refunded_cents?: number
          audited_at?: string
          currency?: string | null
          description?: string | null
          disputed?: boolean
          email_normalized?: string | null
          evidence_ref?: string
          exclusion_reason?: string | null
          id?: string
          livemode?: boolean
          paid_at?: string | null
          qualifies?: boolean
          source?: string
        }
        Relationships: []
      }
      member_access_grants: {
        Row: {
          amount_cents: number | null
          created_at: string
          currency: string | null
          description: string | null
          email_normalized: string | null
          evidence_ref: string
          granted_by: string | null
          id: string
          note: string | null
          paid_at: string | null
          revoked_at: string | null
          revoked_by: string | null
          revoked_by_system: boolean
          source: string
          status: string
          status_reason: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          description?: string | null
          email_normalized?: string | null
          evidence_ref: string
          granted_by?: string | null
          id?: string
          note?: string | null
          paid_at?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_by_system?: boolean
          source: string
          status?: string
          status_reason?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          description?: string | null
          email_normalized?: string | null
          evidence_ref?: string
          granted_by?: string | null
          id?: string
          note?: string | null
          paid_at?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_by_system?: boolean
          source?: string
          status?: string
          status_reason?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      member_billing_profiles: {
        Row: {
          created_at: string
          customer_id: string
          default_payment_method_id: string | null
          stripe_customer_id: string | null
          stripe_customer_source: string | null
          stripe_customer_verified_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          default_payment_method_id?: string | null
          stripe_customer_id?: string | null
          stripe_customer_source?: string | null
          stripe_customer_verified_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          default_payment_method_id?: string | null
          stripe_customer_id?: string | null
          stripe_customer_source?: string | null
          stripe_customer_verified_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_billing_profiles_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_checkout_claims: {
        Row: {
          amount_cents: number | null
          attempts: number
          charge_id: string | null
          checkout_email_normalized: string | null
          checkout_session_id: string
          claimed_at: string | null
          created_at: string
          currency: string | null
          grant_id: string | null
          last_error: string | null
          login_email_normalized: string | null
          paid_at: string | null
          payment_intent_id: string | null
          reservation_id: string
          reserved_until: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          attempts?: number
          charge_id?: string | null
          checkout_email_normalized?: string | null
          checkout_session_id: string
          claimed_at?: string | null
          created_at?: string
          currency?: string | null
          grant_id?: string | null
          last_error?: string | null
          login_email_normalized?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          reservation_id: string
          reserved_until: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          attempts?: number
          charge_id?: string | null
          checkout_email_normalized?: string | null
          checkout_session_id?: string
          claimed_at?: string | null
          created_at?: string
          currency?: string | null
          grant_id?: string | null
          last_error?: string | null
          login_email_normalized?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          reservation_id?: string
          reserved_until?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      member_domain_orders: {
        Row: {
          cloudflare_cost_cents: number
          cloudflare_registration_state: string | null
          created_at: string
          currency: string
          domain: string
          id: string
          last_error: string | null
          member_charge_cents: number
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cloudflare_cost_cents: number
          cloudflare_registration_state?: string | null
          created_at?: string
          currency?: string
          domain: string
          id?: string
          last_error?: string | null
          member_charge_cents: number
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cloudflare_cost_cents?: number
          cloudflare_registration_state?: string | null
          created_at?: string
          currency?: string
          domain?: string
          id?: string
          last_error?: string | null
          member_charge_cents?: number
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_onboarding_profiles: {
        Row: {
          booking_app_status: string | null
          booking_link_status: string | null
          booking_method: string | null
          booking_platform: string | null
          booking_url: string | null
          business_name: string | null
          business_owner_type: string | null
          business_setup_completed_at: string | null
          business_setup_draft: Json | null
          business_setup_draft_updated_at: string | null
          business_types: string[]
          completed_at: string | null
          created_at: string
          currently_cutting: boolean | null
          custom_services: string[]
          cuts_at_owned_business: boolean | null
          guidance_requested: boolean
          hours_text: string | null
          instagram_handle: string | null
          instagram_status: string | null
          logo_help_requested: boolean
          logo_url: string | null
          name_brainstorm_notes: string | null
          name_brainstorm_result: string | null
          name_help_requested: boolean
          other_business_type: string | null
          other_professionals_count: string | null
          photo_url: string | null
          professional_role: string | null
          service_city: string | null
          service_menu: NonNullable<Json>
          services: string[]
          services_confirmed_at: string | null
          services_source: string | null
          updated_at: string
          user_id: string
          website_status: string | null
          website_url: string | null
          work_location_city: string | null
          work_location_postal_code: string | null
          work_location_state: string | null
          work_location_street: string | null
          workplace_other_description: string | null
          workplace_type: string | null
        }
        ComputedFields: never
        Insert: {
          booking_app_status?: string | null
          booking_link_status?: string | null
          booking_method?: string | null
          booking_platform?: string | null
          booking_url?: string | null
          business_name?: string | null
          business_owner_type?: string | null
          business_setup_completed_at?: string | null
          business_setup_draft?: Json | null
          business_setup_draft_updated_at?: string | null
          business_types?: string[]
          completed_at?: string | null
          created_at?: string
          currently_cutting?: boolean | null
          custom_services?: string[]
          cuts_at_owned_business?: boolean | null
          guidance_requested?: boolean
          hours_text?: string | null
          instagram_handle?: string | null
          instagram_status?: string | null
          logo_help_requested?: boolean
          logo_url?: string | null
          name_brainstorm_notes?: string | null
          name_brainstorm_result?: string | null
          name_help_requested?: boolean
          other_business_type?: string | null
          other_professionals_count?: string | null
          photo_url?: string | null
          professional_role?: string | null
          service_city?: string | null
          service_menu?: NonNullable<Json>
          services?: string[]
          services_confirmed_at?: string | null
          services_source?: string | null
          updated_at?: string
          user_id: string
          website_status?: string | null
          website_url?: string | null
          work_location_city?: string | null
          work_location_postal_code?: string | null
          work_location_state?: string | null
          work_location_street?: string | null
          workplace_other_description?: string | null
          workplace_type?: string | null
        }
        Update: {
          booking_app_status?: string | null
          booking_link_status?: string | null
          booking_method?: string | null
          booking_platform?: string | null
          booking_url?: string | null
          business_name?: string | null
          business_owner_type?: string | null
          business_setup_completed_at?: string | null
          business_setup_draft?: Json | null
          business_setup_draft_updated_at?: string | null
          business_types?: string[]
          completed_at?: string | null
          created_at?: string
          currently_cutting?: boolean | null
          custom_services?: string[]
          cuts_at_owned_business?: boolean | null
          guidance_requested?: boolean
          hours_text?: string | null
          instagram_handle?: string | null
          instagram_status?: string | null
          logo_help_requested?: boolean
          logo_url?: string | null
          name_brainstorm_notes?: string | null
          name_brainstorm_result?: string | null
          name_help_requested?: boolean
          other_business_type?: string | null
          other_professionals_count?: string | null
          photo_url?: string | null
          professional_role?: string | null
          service_city?: string | null
          service_menu?: NonNullable<Json>
          services?: string[]
          services_confirmed_at?: string | null
          services_source?: string | null
          updated_at?: string
          user_id?: string
          website_status?: string | null
          website_url?: string | null
          work_location_city?: string | null
          work_location_postal_code?: string | null
          work_location_state?: string | null
          work_location_street?: string | null
          workplace_other_description?: string | null
          workplace_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_onboarding_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_websites: {
        Row: {
          cloudflare_attachment_status: string
          cloudflare_last_error: string | null
          cloudflare_registration_status: string
          cloudflare_worker_domain_id: string | null
          created_at: string
          custom_domain: string | null
          deployment_status: string
          editor_drafts: NonNullable<Json>
          hair_system_document: NonNullable<Json>
          hair_system_html: string | null
          home_document: NonNullable<Json>
          home_html: string | null
          id: string
          live_url: string | null
          published_at: string | null
          published_pages: NonNullable<Json>
          site_slug: string
          template_key: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cloudflare_attachment_status?: string
          cloudflare_last_error?: string | null
          cloudflare_registration_status?: string
          cloudflare_worker_domain_id?: string | null
          created_at?: string
          custom_domain?: string | null
          deployment_status?: string
          editor_drafts?: NonNullable<Json>
          hair_system_document?: NonNullable<Json>
          hair_system_html?: string | null
          home_document?: NonNullable<Json>
          home_html?: string | null
          id?: string
          live_url?: string | null
          published_at?: string | null
          published_pages?: NonNullable<Json>
          site_slug: string
          template_key?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cloudflare_attachment_status?: string
          cloudflare_last_error?: string | null
          cloudflare_registration_status?: string
          cloudflare_worker_domain_id?: string | null
          created_at?: string
          custom_domain?: string | null
          deployment_status?: string
          editor_drafts?: NonNullable<Json>
          hair_system_document?: NonNullable<Json>
          hair_system_html?: string | null
          home_document?: NonNullable<Json>
          home_html?: string | null
          id?: string
          live_url?: string | null
          published_at?: string | null
          published_pages?: NonNullable<Json>
          site_slug?: string
          template_key?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meta_ad_accounts: {
        Row: {
          account_mode: string
          active: boolean
          created_at: string
          currency: string
          meta_ad_account_id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_mode?: string
          active?: boolean
          created_at?: string
          currency?: string
          meta_ad_account_id: string
          name: string
          updated_at?: string
        }
        Update: {
          account_mode?: string
          active?: boolean
          created_at?: string
          currency?: string
          meta_ad_account_id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      meta_agency_credential_status: {
        Row: {
          action_required: string | null
          data_access_expires_at: string | null
          expires_at: string | null
          id: number
          last_checked_at: string | null
          last_error_code: number | null
          last_error_message: string | null
          last_healthy_at: string | null
          last_renewal_attempt_at: string | null
          last_renewed_at: string | null
          renewable: boolean | null
          scopes: string[]
          state: string
          token_source: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_required?: string | null
          data_access_expires_at?: string | null
          expires_at?: string | null
          id?: number
          last_checked_at?: string | null
          last_error_code?: number | null
          last_error_message?: string | null
          last_healthy_at?: string | null
          last_renewal_attempt_at?: string | null
          last_renewed_at?: string | null
          renewable?: boolean | null
          scopes?: string[]
          state?: string
          token_source?: string | null
          updated_at?: string
        }
        Update: {
          action_required?: string | null
          data_access_expires_at?: string | null
          expires_at?: string | null
          id?: number
          last_checked_at?: string | null
          last_error_code?: number | null
          last_error_message?: string | null
          last_healthy_at?: string | null
          last_renewal_attempt_at?: string | null
          last_renewed_at?: string | null
          renewable?: boolean | null
          scopes?: string[]
          state?: string
          token_source?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meta_agency_credentials: {
        Row: {
          ad_account_id: string
          app_id: string
          business_id: string
          created_at: string
          data_access_expires_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean
          scopes: string[]
          secret_id: string
          source: string
          superseded_at: string | null
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          ad_account_id: string
          app_id: string
          business_id: string
          created_at?: string
          data_access_expires_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          scopes?: string[]
          secret_id: string
          source: string
          superseded_at?: string | null
          verified_at?: string
        }
        Update: {
          ad_account_id?: string
          app_id?: string
          business_id?: string
          created_at?: string
          data_access_expires_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          scopes?: string[]
          secret_id?: string
          source?: string
          superseded_at?: string | null
          verified_at?: string
        }
        Relationships: []
      }
      module_files: {
        Row: {
          created_at: string
          file_name: string
          file_type: string | null
          file_url: string
          id: string
          module_id: string
          order_index: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_type?: string | null
          file_url: string
          id?: string
          module_id: string
          order_index?: number
        }
        Update: {
          created_at?: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          module_id?: string
          order_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "module_files_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      module_note_items: {
        Row: {
          content: string
          created_at: string
          id: string
          link_text: string | null
          link_url: string | null
          note_section_id: string
          order_index: number
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          link_text?: string | null
          link_url?: string | null
          note_section_id: string
          order_index?: number
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          link_text?: string | null
          link_url?: string | null
          note_section_id?: string
          order_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "module_note_items_note_section_id_fkey"
            columns: ["note_section_id"]
            isOneToOne: false
            referencedRelation: "module_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      module_notes: {
        Row: {
          created_at: string
          id: string
          module_id: string
          order_index: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          module_id: string
          order_index?: number
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          module_id?: string
          order_index?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_notes_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          certification_photo_type: string | null
          course_id: string
          created_at: string
          description: string | null
          duration: string | null
          has_download: boolean
          has_homework: boolean
          has_quiz: boolean
          id: string
          is_certification_requirement: boolean
          is_directory_enrollment: boolean
          is_published: boolean
          notes_content: string | null
          order_index: number
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          certification_photo_type?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          duration?: string | null
          has_download?: boolean
          has_homework?: boolean
          has_quiz?: boolean
          id?: string
          is_certification_requirement?: boolean
          is_directory_enrollment?: boolean
          is_published?: boolean
          notes_content?: string | null
          order_index?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          certification_photo_type?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          duration?: string | null
          has_download?: boolean
          has_homework?: boolean
          has_quiz?: boolean
          id?: string
          is_certification_requirement?: boolean
          is_directory_enrollment?: boolean
          is_published?: boolean
          notes_content?: string | null
          order_index?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      order_notifications: {
        Row: {
          attempts: number
          channel: string
          created_at: string
          event_id: string | null
          id: string
          order_id: string
          provider: string
          provider_message_id: string | null
          reason: string | null
          recipient_hint: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          created_at?: string
          event_id?: string | null
          id?: string
          order_id: string
          provider?: string
          provider_message_id?: string | null
          reason?: string | null
          recipient_hint?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          channel?: string
          created_at?: string
          event_id?: string | null
          id?: string
          order_id?: string
          provider?: string
          provider_message_id?: string | null
          reason?: string | null
          recipient_hint?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          checkout_draft_id: string | null
          created_at: string
          customer_email: string
          customer_name: string | null
          external_order_id: string | null
          id: string
          order_date: string
          order_details: Json | null
          payment_reference: string | null
          status: string
          stripe_checkout_session_id: string | null
          system_index: number | null
          tracking_number: string | null
          tracking_seen: boolean
          tracking_url: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_draft_id?: string | null
          created_at?: string
          customer_email: string
          customer_name?: string | null
          external_order_id?: string | null
          id?: string
          order_date?: string
          order_details?: Json | null
          payment_reference?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          system_index?: number | null
          tracking_number?: string | null
          tracking_seen?: boolean
          tracking_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          checkout_draft_id?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string | null
          external_order_id?: string | null
          id?: string
          order_date?: string
          order_details?: Json | null
          payment_reference?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          system_index?: number | null
          tracking_number?: string | null
          tracking_seen?: boolean
          tracking_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      password_recovery_audit: {
        Row: {
          channel: string
          created_at: string
          email_hash: string
          id: string
          ip_hash: string | null
          provider_message_id: string | null
          reason: string | null
          requested_at: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          email_hash: string
          id?: string
          ip_hash?: string | null
          provider_message_id?: string | null
          reason?: string | null
          requested_at?: string
          status: string
          user_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          email_hash?: string
          id?: string
          ip_hash?: string | null
          provider_message_id?: string | null
          reason?: string | null
          requested_at?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      password_reset_delivery_attempts: {
        Row: {
          channel: string
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          outcome: string
          reason: string | null
          requested_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          outcome: string
          reason?: string | null
          requested_at?: string
          user_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          outcome?: string
          reason?: string | null
          requested_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      password_reset_requirements: {
        Row: {
          completed_at: string | null
          created_at: string
          email: string
          requested_by: string | null
          required: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          email: string
          requested_by?: string | null
          required?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          email?: string
          requested_by?: string | null
          required?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_reset_requirements_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_reset_requirements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      password_reset_short_links: {
        Row: {
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          token_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          token_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          button_text: string | null
          created_at: string
          description: string | null
          id: string
          image_position_x: number
          image_position_y: number
          image_url: string | null
          link_url: string | null
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_position_x?: number
          image_position_y?: number
          image_url?: string | null
          link_url?: string | null
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_position_x?: number
          image_position_y?: number
          image_url?: string | null
          link_url?: string | null
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          agreement_signed_at: string | null
          avatar_url: string | null
          business_address_line1: string | null
          business_address_line2: string | null
          business_city: string | null
          business_country_code: string | null
          business_name: string | null
          business_postal_code: string | null
          business_state: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          last_active_at: string | null
          phone: string | null
          signature_data: string | null
          skip_agreement: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreement_signed_at?: string | null
          avatar_url?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country_code?: string | null
          business_name?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          last_active_at?: string | null
          phone?: string | null
          signature_data?: string | null
          skip_agreement?: boolean | null
          updated_at?: string
        }
        Update: {
          agreement_signed_at?: string | null
          avatar_url?: string | null
          business_address_line1?: string | null
          business_address_line2?: string | null
          business_city?: string | null
          business_country_code?: string | null
          business_name?: string | null
          business_postal_code?: string | null
          business_state?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          last_active_at?: string | null
          phone?: string | null
          signature_data?: string | null
          skip_agreement?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      program_enrollment_evidence: {
        Row: {
          amount_received_minor: number
          billing_email_normalized: string | null
          contact_email_normalized: string | null
          created_at: string
          currency: string
          ghl_contact_id: string
          ghl_location_id: string
          ghl_order_id: string
          id: string
          offer_description: string
          order_created_at: string
          paid_at: string
          revoked_at: string | null
          revoked_reason: string | null
          source: string
          source_event_id: string | null
          status: string
          stripe_charge_id: string
          stripe_payment_intent_id: string
          updated_at: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          amount_received_minor: number
          billing_email_normalized?: string | null
          contact_email_normalized?: string | null
          created_at?: string
          currency: string
          ghl_contact_id: string
          ghl_location_id: string
          ghl_order_id: string
          id?: string
          offer_description: string
          order_created_at: string
          paid_at: string
          revoked_at?: string | null
          revoked_reason?: string | null
          source: string
          source_event_id?: string | null
          status?: string
          stripe_charge_id: string
          stripe_payment_intent_id: string
          updated_at?: string
          verified_at?: string
        }
        Update: {
          amount_received_minor?: number
          billing_email_normalized?: string | null
          contact_email_normalized?: string | null
          created_at?: string
          currency?: string
          ghl_contact_id?: string
          ghl_location_id?: string
          ghl_order_id?: string
          id?: string
          offer_description?: string
          order_created_at?: string
          paid_at?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          source?: string
          source_event_id?: string | null
          status?: string
          stripe_charge_id?: string
          stripe_payment_intent_id?: string
          updated_at?: string
          verified_at?: string
        }
        Relationships: []
      }
      push_notification_deliveries: {
        Row: {
          attempted_count: number
          body: string
          created_at: string
          created_by: string | null
          delivered_count: number
          failed_count: number
          id: string
          recipient_user_id: string | null
          target_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          attempted_count?: number
          body: string
          created_at?: string
          created_by?: string | null
          delivered_count?: number
          failed_count?: number
          id?: string
          recipient_user_id?: string | null
          target_url?: string | null
          title: string
        }
        Update: {
          attempted_count?: number
          body?: string
          created_at?: string
          created_by?: string | null
          delivered_count?: number
          failed_count?: number
          id?: string
          recipient_user_id?: string | null
          target_url?: string | null
          title?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          subscription: NonNullable<Json>
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          subscription: NonNullable<Json>
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          subscription?: NonNullable<Json>
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qr_links: {
        Row: {
          created_at: string
          destination_url: string
          id: string
          label: string
          scan_count: number
          short_code: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination_url: string
          id?: string
          label: string
          scan_count?: number
          short_code: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          destination_url?: string
          id?: string
          label?: string
          scan_count?: number
          short_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_answers: {
        Row: {
          answer_text: string
          created_at: string
          id: string
          is_correct: boolean
          order_index: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          answer_text: string
          created_at?: string
          id?: string
          is_correct?: boolean
          order_index?: number
          question_id: string
        }
        Update: {
          answer_text?: string
          created_at?: string
          id?: string
          is_correct?: boolean
          order_index?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          created_at: string
          id: string
          lesson_id: string | null
          module_id: string | null
          order_index: number
          question_image_url: string | null
          question_text: string
          question_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          order_index?: number
          question_image_url?: string | null
          question_text: string
          question_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          order_index?: number
          question_image_url?: string | null
          question_text?: string
          question_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_clients: {
        Row: {
          client_email: string | null
          client_name: string | null
          client_phone: string
          created_at: string
          id: string
          referral_redeemed_count: number
          referred_by_client_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_email?: string | null
          client_name?: string | null
          client_phone: string
          created_at?: string
          id?: string
          referral_redeemed_count?: number
          referred_by_client_id?: string | null
          user_id: string
        }
        Update: {
          client_email?: string | null
          client_name?: string | null
          client_phone?: string
          created_at?: string
          id?: string
          referral_redeemed_count?: number
          referred_by_client_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_clients_referred_by_client_id_fkey"
            columns: ["referred_by_client_id"]
            isOneToOne: false
            referencedRelation: "reward_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_visits: {
        Row: {
          client_id: string
          created_at: string
          id: string
          is_redemption: boolean
          user_id: string
          visited_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          is_redemption?: boolean
          user_id: string
          visited_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          is_redemption?: boolean
          user_id?: string
          visited_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_visits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "reward_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_opt_outs: {
        Row: {
          created_at: string
          id: string
          phone: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          phone: string
          source?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          phone?: string
          source?: string | null
        }
        Relationships: []
      }
      sms_reminders: {
        Row: {
          created_at: string
          id: string
          last_list_id: string | null
          last_progress_snapshot: number
          last_sent_at: string | null
          reminder_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_list_id?: string | null
          last_progress_snapshot?: number
          last_sent_at?: string | null
          reminder_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_list_id?: string | null
          last_progress_snapshot?: number
          last_sent_at?: string | null
          reminder_count?: number
          user_id?: string
        }
        Relationships: []
      }
      specialist_directory: {
        Row: {
          approved: boolean
          approved_at: string | null
          bio: string | null
          booking_url: string | null
          business_name: string
          city: string
          created_at: string
          email: string | null
          first_name: string | null
          hero_photo_url: string | null
          id: string
          instagram_handle: string | null
          last_name: string | null
          latitude: number | null
          longitude: number | null
          phone: string | null
          state: string
          updated_at: string
          user_id: string
          visible: boolean
          zip_code: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          approved_at?: string | null
          bio?: string | null
          booking_url?: string | null
          business_name: string
          city: string
          created_at?: string
          email?: string | null
          first_name?: string | null
          hero_photo_url?: string | null
          id?: string
          instagram_handle?: string | null
          last_name?: string | null
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          state: string
          updated_at?: string
          user_id: string
          visible?: boolean
          zip_code: string
        }
        Update: {
          approved?: boolean
          approved_at?: string | null
          bio?: string | null
          booking_url?: string | null
          business_name?: string
          city?: string
          created_at?: string
          email?: string | null
          first_name?: string | null
          hero_photo_url?: string | null
          id?: string
          instagram_handle?: string | null
          last_name?: string | null
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          state?: string
          updated_at?: string
          user_id?: string
          visible?: boolean
          zip_code?: string
        }
        Relationships: []
      }
      supplier_payment_markers: {
        Row: {
          marked_by: string
          order_id: string
          paid_at: string
        }
        ComputedFields: never
        Insert: {
          marked_by?: string
          order_id: string
          paid_at?: string
        }
        Update: {
          marked_by?: string
          order_id?: string
          paid_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_payment_markers_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      support_conversations: {
        Row: {
          created_at: string
          id: string
          member_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_conversations_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_message_events: {
        Row: {
          actor_id: string | null
          attachment_mime_type: string | null
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          body: string
          conversation_id: string
          event_type: string
          id: string
          message_id: string
          occurred_at: string
          previous_body: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          attachment_mime_type?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body: string
          conversation_id: string
          event_type: string
          id?: string
          message_id: string
          occurred_at?: string
          previous_body?: string | null
        }
        Update: {
          actor_id?: string | null
          attachment_mime_type?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body?: string
          conversation_id?: string
          event_type?: string
          id?: string
          message_id?: string
          occurred_at?: string
          previous_body?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_message_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_message_events_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_message_events_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "support_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      support_message_reactions: {
        Row: {
          conversation_id: string
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_message_reactions_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "support_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_message_sms_alerts: {
        Row: {
          attempts: number
          claimed_at: string | null
          conversation_id: string
          created_at: string
          dispatch_request_id: number | null
          last_error: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_message_id: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string | null
          conversation_id: string
          created_at?: string
          dispatch_request_id?: number | null
          last_error?: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          conversation_id?: string
          created_at?: string
          dispatch_request_id?: number | null
          last_error?: string | null
          member_id?: string
          message_created_at?: string
          message_id?: string
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_message_sms_alerts_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: true
            referencedRelation: "support_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          attachment_mime_type: string | null
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          body: string
          conversation_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          edited_at: string | null
          id: string
          read_by_admin_at: string | null
          read_by_member_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_mime_type?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body: string
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          id?: string
          read_by_admin_at?: string | null
          read_by_member_at?: string | null
          sender_id: string
        }
        Update: {
          attachment_mime_type?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body?: string
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          id?: string
          read_by_admin_at?: string | null
          read_by_member_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_messages_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_reply_sms_notifications: {
        Row: {
          attempts: number
          claimed_at: string | null
          conversation_id: string
          created_at: string
          dispatch_request_id: number | null
          from_number: string | null
          ghl_contact_id: string | null
          last_error: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_from: string | null
          provider_message_id: string | null
          provider_status: string | null
          recipient_last4: string | null
          sender_id: string
          sender_verified: boolean | null
          sent_at: string | null
          status: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string | null
          conversation_id: string
          created_at?: string
          dispatch_request_id?: number | null
          from_number?: string | null
          ghl_contact_id?: string | null
          last_error?: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_from?: string | null
          provider_message_id?: string | null
          provider_status?: string | null
          recipient_last4?: string | null
          sender_id: string
          sender_verified?: boolean | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          conversation_id?: string
          created_at?: string
          dispatch_request_id?: number | null
          from_number?: string | null
          ghl_contact_id?: string | null
          last_error?: string | null
          member_id?: string
          message_created_at?: string
          message_id?: string
          provider_from?: string | null
          provider_message_id?: string | null
          provider_status?: string | null
          recipient_last4?: string | null
          sender_id?: string
          sender_verified?: boolean | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_reply_sms_notifications_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: true
            referencedRelation: "support_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      todo_subtasks: {
        Row: {
          created_at: string
          id: string
          module_id: string | null
          order_index: number
          title: string
          todo_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          module_id?: string | null
          order_index?: number
          title: string
          todo_id: string
        }
        Update: {
          created_at?: string
          id?: string
          module_id?: string | null
          order_index?: number
          title?: string
          todo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "todo_subtasks_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "todo_subtasks_todo_id_fkey"
            columns: ["todo_id"]
            isOneToOne: false
            referencedRelation: "todos"
            referencedColumns: ["id"]
          },
        ]
      }
      todos: {
        Row: {
          course_id: string | null
          created_at: string
          description: string | null
          id: string
          module_id: string | null
          order_index: number
          title: string
          type: string
          updated_at: string
          week_number: number | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          module_id?: string | null
          order_index?: number
          title: string
          type?: string
          updated_at?: string
          week_number?: number | null
        }
        Update: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          module_id?: string | null
          order_index?: number
          title?: string
          type?: string
          updated_at?: string
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "todos_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "todos_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_dynamic_todo_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          item_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          item_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_dynamic_todo_progress_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "dynamic_todo_items"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      user_quiz_attempts: {
        Row: {
          completed_at: string
          created_at: string
          id: string
          lesson_id: string | null
          module_id: string | null
          score: number
          total_questions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          score?: number
          total_questions?: number
          user_id: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          score?: number
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_quiz_attempts_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_quiz_responses: {
        Row: {
          attempt_id: string
          created_at: string
          id: string
          is_correct: boolean
          question_id: string
          selected_answer_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          created_at?: string
          id?: string
          is_correct: boolean
          question_id: string
          selected_answer_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          selected_answer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_quiz_responses_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "user_quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quiz_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quiz_responses_selected_answer_id_fkey"
            columns: ["selected_answer_id"]
            isOneToOne: false
            referencedRelation: "quiz_answer_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quiz_responses_selected_answer_id_fkey"
            columns: ["selected_answer_id"]
            isOneToOne: false
            referencedRelation: "quiz_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subtask_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          subtask_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          subtask_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          subtask_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subtask_progress_subtask_id_fkey"
            columns: ["subtask_id"]
            isOneToOne: false
            referencedRelation: "todo_subtasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_todos: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          todo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          todo_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          todo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_todos_todo_id_fkey"
            columns: ["todo_id"]
            isOneToOne: false
            referencedRelation: "todos"
            referencedColumns: ["id"]
          },
        ]
      }
      user_training_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          game_type: string
          id: string
          score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          game_type: string
          id?: string
          score?: number | null
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          game_type?: string
          id?: string
          score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      video_watch_progress: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          duration_seconds: number
          id: string
          last_position_seconds: number
          last_watched_at: string | null
          lesson_id: string | null
          module_id: string
          updated_at: string
          user_id: string
          video_key: string
          watched_percent: number
          watched_seconds: number
          watched_seconds_map: number[]
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          duration_seconds?: number
          id?: string
          last_position_seconds?: number
          last_watched_at?: string | null
          lesson_id?: string | null
          module_id: string
          updated_at?: string
          user_id: string
          video_key: string
          watched_percent?: number
          watched_seconds?: number
          watched_seconds_map?: number[]
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          duration_seconds?: number
          id?: string
          last_position_seconds?: number
          last_watched_at?: string | null
          lesson_id?: string | null
          module_id?: string
          updated_at?: string
          user_id?: string
          video_key?: string
          watched_percent?: number
          watched_seconds?: number
          watched_seconds_map?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "video_watch_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_watch_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_watch_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      website_editor_entitlements: {
        Row: {
          created_at: string
          custom_domain: string | null
          template_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_domain?: string | null
          template_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_domain?: string | null
          template_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "website_editor_entitlements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      website_hair_system_inquiries: {
        Row: {
          concern: string
          created_at: string
          email: string
          email_error: string | null
          email_provider_id: string | null
          email_provider_status: string | null
          email_status: string
          first_name: string
          ghl_contact_id: string | null
          id: string
          last_name: string
          member_id: string
          notes: string
          notified_phone_last4: string | null
          origin_url: string | null
          phone: string
          request_id: string
          sms_error: string | null
          sms_provider_id: string | null
          sms_provider_status: string | null
          sms_status: string
          updated_at: string
          website_id: string
        }
        ComputedFields: never
        Insert: {
          concern: string
          created_at?: string
          email: string
          email_error?: string | null
          email_provider_id?: string | null
          email_provider_status?: string | null
          email_status?: string
          first_name: string
          ghl_contact_id?: string | null
          id?: string
          last_name: string
          member_id: string
          notes?: string
          notified_phone_last4?: string | null
          origin_url?: string | null
          phone: string
          request_id: string
          sms_error?: string | null
          sms_provider_id?: string | null
          sms_provider_status?: string | null
          sms_status?: string
          updated_at?: string
          website_id: string
        }
        Update: {
          concern?: string
          created_at?: string
          email?: string
          email_error?: string | null
          email_provider_id?: string | null
          email_provider_status?: string | null
          email_status?: string
          first_name?: string
          ghl_contact_id?: string | null
          id?: string
          last_name?: string
          member_id?: string
          notes?: string
          notified_phone_last4?: string | null
          origin_url?: string | null
          phone?: string
          request_id?: string
          sms_error?: string | null
          sms_provider_id?: string | null
          sms_provider_status?: string | null
          sms_status?: string
          updated_at?: string
          website_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "website_hair_system_inquiries_website_id_fkey"
            columns: ["website_id"]
            isOneToOne: false
            referencedRelation: "member_websites"
            referencedColumns: ["id"]
          },
        ]
      }
      website_templates: {
        Row: {
          asset_origin: string | null
          created_at: string
          display_name: string
          field_rules: NonNullable<Json>
          pages: NonNullable<Json>
          repeat_rules: NonNullable<Json>
          template_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_origin?: string | null
          created_at?: string
          display_name: string
          field_rules?: NonNullable<Json>
          pages?: NonNullable<Json>
          repeat_rules?: NonNullable<Json>
          template_key: string
          updated_at?: string
        }
        Update: {
          asset_origin?: string | null
          created_at?: string
          display_name?: string
          field_rules?: NonNullable<Json>
          pages?: NonNullable<Json>
          repeat_rules?: NonNullable<Json>
          template_key?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      published_sites: {
        Row: {
          custom_domain: string | null
          legacy_origin: string | null
          published_at: string | null
          published_pages: Json | null
          site_slug: string | null
          template_key: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_answer_options: {
        Row: {
          answer_text: string | null
          created_at: string | null
          id: string | null
          order_index: number | null
          question_id: string | null
        }
        ComputedFields: never
        Insert: {
          answer_text?: string | null
          created_at?: string | null
          id?: string | null
          order_index?: number | null
          question_id?: string | null
        }
        Update: {
          answer_text?: string | null
          created_at?: string | null
          id?: string | null
          order_index?: number | null
          question_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      affiliate_apply_dispute: {
        Args: {
          _event_id: string
          _livemode: boolean
          _payment_intent_id: string
        }
        Returns: Json
      }
      affiliate_apply_refund: {
        Args: {
          _event_id: string
          _livemode: boolean
          _payment_intent_id: string
          _refunded_total_cents: number
        }
        Returns: Json
      }
      affiliate_claim_webhook_event: {
        Args: {
          _digest: string
          _event_id: string
          _event_type: string
          _livemode: boolean
          _stale_seconds?: number
        }
        Returns: string
      }
      affiliate_complete_webhook_event: {
        Args: { _error?: string; _event_id: string; _status: string }
        Returns: undefined
      }
      affiliate_record_enrollment_payment: {
        Args: { _payload: Json }
        Returns: Json
      }
      affiliate_resolve_dispute: {
        Args: {
          _event_id: string
          _livemode: boolean
          _payment_intent_id: string
          _won: boolean
        }
        Returns: Json
      }
      affiliate_totals: {
        Args: { _affiliate_id: string }
        Returns: {
          adjustment_cents: number
          paid_cents: number
          pending_cents: number
          referrals: number
          verified_cents: number
        }[]
      }
      affiliate_transfer_claim: {
        Args: {
          _limit?: number
          _livemode: boolean
          _stale_seconds?: number
          _worker: string
        }
        Returns: {
          affiliate_id: string
          amount_cents: number
          attempts: number
          blocked_kind: string | null
          commission_id: string
          created_at: string
          currency: string
          destination_account_id: string | null
          failure_code: string | null
          failure_message: string | null
          hold_basis_at: string | null
          id: string
          idempotency_key: string
          livemode: boolean
          locked_at: string | null
          locked_by: string | null
          needs_reconciliation: boolean
          next_attempt_at: string
          payout_arrival_at: string | null
          payout_status: string | null
          reconciliation_note: string | null
          release_after: string
          sent_at: string | null
          status: string
          stripe_destination_payment_id: string | null
          stripe_payout_id: string | null
          stripe_transfer_id: string | null
          transfer_group: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "affiliate_transfers"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      affiliate_transfer_enqueue: {
        Args: {
          _delay_days: number
          _limit?: number
          _livemode: boolean
          _release_timing: string
        }
        Returns: number
      }
      affiliate_transfer_release: {
        Args: { _id: string; _patch: Json; _worker: string }
        Returns: boolean
      }
      claim_buyer_shipping_notifications: {
        Args: { _limit?: number }
        Returns: {
          attempts: number
          claimed_at: string | null
          created_at: string
          due_at: string
          id: string
          new_keys: string[]
          order_id: string
          reason: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "buyer_shipping_notifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_certification_install_alert: {
        Args: { _submission_id: string }
        Returns: boolean
      }
      claim_custom_request_delivery: {
        Args: { _channel: string; _request_id: string }
        Returns: string
      }
      claim_order_notification: {
        Args: { _channel: string; _event_id: string; _order_id: string }
        Returns: string
      }
      claim_support_message_sms_alert: {
        Args: { _message_id: string }
        Returns: {
          attempts: number
          claimed_at: string | null
          conversation_id: string
          created_at: string
          dispatch_request_id: number | null
          last_error: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_message_id: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "support_message_sms_alerts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_support_reply_sms: {
        Args: { _message_id: string }
        Returns: {
          attempts: number
          claimed_at: string | null
          conversation_id: string
          created_at: string
          dispatch_request_id: number | null
          from_number: string | null
          ghl_contact_id: string | null
          last_error: string | null
          member_id: string
          message_created_at: string
          message_id: string
          provider_from: string | null
          provider_message_id: string | null
          provider_status: string | null
          recipient_last4: string | null
          sender_id: string
          sender_verified: boolean | null
          sent_at: string | null
          status: string
          updated_at: string
          verified_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "support_reply_sms_notifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      cleanup_old_marketing_images: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      complete_current_user_password_reset: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      current_user_requires_password_reset: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      decrypt_token: {
        Args: { encryption_key: string; token_id: string }
        Returns: string
      }
      edit_support_message: {
        Args: { p_body: string; p_message_id: string }
        Returns: undefined
      }
      hair_system_claim_webhook_event: {
        Args: {
          _digest: string
          _event_id: string
          _event_type: string
          _livemode: boolean
        }
        Returns: string
      }
      hair_system_materialize_paid_draft: {
        Args: { _draft_id: string; _session_id: string; _user_id: string }
        Returns: string[]
      }
      has_member_access: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      link_member_stripe_customer: {
        Args: {
          _payment_method_id?: string
          _source: string
          _stripe_customer_id: string
          _user_id: string
        }
        Returns: string
      }
      list_specialists_by_state: {
        Args: { state_code: string }
        Returns: {
          bio: string
          booking_url: string
          business_name: string
          city: string
          first_name: string
          hero_photo_url: string
          id: string
          instagram_handle: string
          last_name: string
          latitude: number
          longitude: number
          phone: string
          state: string
        }[]
      }
      manual_individual_duplicate_state: {
        Args: {
          _address1: string
          _fingerprint: string
          _name: string
          _postal_code: string
          _repeat_of: string
          _request_key: string
          _variant: string
        }
        Returns: Json
      }
      manual_kit_duplicate_state: {
        Args: {
          _address1: string
          _email: string
          _name: string
          _phone: string
          _postal_code: string
          _request_key: string
        }
        Returns: Json
      }
      mark_support_messages_read: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      member_access_enforced: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      member_access_new_account_cutover: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      member_access_payment_exclusion: {
        Args: {
          _p: Omit<
            Database["public"]["Tables"]["affiliate_payments"]["Row"],
            Database["public"]["Tables"]["affiliate_payments"]["ComputedFields"]
          >
        }
        Returns: string
      }
      member_checkout_claim_attach_user: {
        Args: { _reservation: string; _session_id: string; _user_id: string }
        Returns: boolean
      }
      member_checkout_claim_complete: {
        Args: { _reservation: string; _session_id: string; _user_id: string }
        Returns: string
      }
      member_checkout_claim_release: {
        Args: { _error: string; _reservation: string; _session_id: string }
        Returns: boolean
      }
      member_checkout_claim_reserve: {
        Args: {
          _amount: number
          _charge: string
          _checkout_email: string
          _currency: string
          _login_email: string
          _paid_at: string
          _payment_intent: string
          _reservation: string
          _session_id: string
        }
        Returns: string
      }
      member_checkout_email_has_account: {
        Args: { _email: string }
        Returns: boolean
      }
      member_content_allowed: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      member_content_allowed_for: {
        Args: { _user_id: string }
        Returns: boolean
      }
      member_legacy_access_allowed: {
        Args: { _user_id: string }
        Returns: boolean
      }
      meta_agency_activate_credential: {
        Args: {
          _app_id: string
          _data_access_expires_at: string
          _expires_at: string
          _scopes: string[]
          _secret_id: string
          _source: string
        }
        Returns: string
      }
      my_member_access: { Args: Record<PropertyKey, never>; Returns: Json }
      order_tracking_keys: {
        Args: { _details: Json; _primary: string }
        Returns: string[]
      }
      password_reset_required_for_email: {
        Args: { _email: string }
        Returns: boolean
      }
      resolve_qr_link: {
        Args: { code: string }
        Returns: {
          destination_url: string
        }[]
      }
      search_specialists: {
        Args: { radius_miles?: number; search_lat: number; search_lng: number }
        Returns: {
          bio: string
          booking_url: string
          business_name: string
          city: string
          distance_miles: number
          email: string
          first_name: string
          hero_photo_url: string
          id: string
          instagram_handle: string
          last_name: string
          phone: string
          state: string
        }[]
      }
      store_encrypted_token: {
        Args: { encryption_key: string; token_value: string }
        Returns: string
      }
      support_message_sms_alert_missing: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      support_message_sms_alert_retry_candidates: {
        Args: { _limit: number }
        Returns: string[]
      }
      support_reply_sms_missing: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      support_reply_sms_retry_candidates: {
        Args: { _limit: number }
        Returns: string[]
      }
      unsend_support_message: {
        Args: { p_message_id: string }
        Returns: undefined
      }
      verify_buyer_shipping_cron_token: {
        Args: { _token: string }
        Returns: boolean
      }
      verify_managed_ad_reporting_cron_token: {
        Args: { _token: string }
        Returns: boolean
      }
      verify_meta_agency_credential_cron_token: {
        Args: { _token: string }
        Returns: boolean
      }
      verify_support_reply_sms_token: {
        Args: { _token: string }
        Returns: boolean
      }
      verify_support_sms_alert_token: {
        Args: { _token: string }
        Returns: boolean
      }
      vlix_certification_facts: {
        Args: { p_email: string }
        Returns: {
          certified: boolean
          certified_at: string
          confirmed_account: boolean
        }[]
      }
      vlix_has_issued_hair_system_certificate: {
        Args: { p_email: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "member" | "manufacturer"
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
      app_role: ["admin", "member", "manufacturer"],
    },
  },
} as const
