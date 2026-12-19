export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      allergies: {
        Row: {
          allergen: string;
          created_at: string;
          id: string;
          normalized_allergen: string;
          reaction: string | null;
          severity: string;
          user_id: string;
        };
        Insert: {
          allergen: string;
          created_at?: string;
          id?: string;
          normalized_allergen: string;
          reaction?: string | null;
          severity?: string;
          user_id: string;
        };
        Update: {
          allergen?: string;
          created_at?: string;
          id?: string;
          normalized_allergen?: string;
          reaction?: string | null;
          severity?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      lab_results: {
        Row: {
          created_at: string;
          document_id: string | null;
          flag: string;
          id: string;
          lab_name: string | null;
          ref_high: number | null;
          ref_low: number | null;
          test_key: string;
          test_name: string;
          tested_at: string;
          unit: string | null;
          user_id: string;
          value_numeric: number | null;
          value_text: string;
        };
        Insert: {
          created_at?: string;
          document_id?: string | null;
          flag?: string;
          id?: string;
          lab_name?: string | null;
          ref_high?: number | null;
          ref_low?: number | null;
          test_key: string;
          test_name: string;
          tested_at?: string;
          unit?: string | null;
          user_id: string;
          value_numeric?: number | null;
          value_text: string;
        };
        Update: {
          created_at?: string;
          document_id?: string | null;
          flag?: string;
          id?: string;
          lab_name?: string | null;
          ref_high?: number | null;
          ref_low?: number | null;
          test_key?: string;
          test_name?: string;
          tested_at?: string;
          unit?: string | null;
          user_id?: string;
          value_numeric?: number | null;
          value_text?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lab_results_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'medical_documents';
            referencedColumns: ['id'];
          },
        ];
      };
      medical_documents: {
        Row: {
          clinic_name: string | null;
          confirmed_at: string | null;
          created_at: string;
          doc_type: string;
          doctor_name: string | null;
          id: string;
          patient_summary_bn: string | null;
          patient_summary_en: string | null;
          raw_extraction: Json | null;
          status: string;
          storage_path: string;
          user_id: string;
          visit_date: string | null;
        };
        Insert: {
          clinic_name?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          doc_type?: string;
          doctor_name?: string | null;
          id?: string;
          patient_summary_bn?: string | null;
          patient_summary_en?: string | null;
          raw_extraction?: Json | null;
          status?: string;
          storage_path: string;
          user_id: string;
          visit_date?: string | null;
        };
        Update: {
          clinic_name?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          doc_type?: string;
          doctor_name?: string | null;
          id?: string;
          patient_summary_bn?: string | null;
          patient_summary_en?: string | null;
          raw_extraction?: Json | null;
          status?: string;
          storage_path?: string;
          user_id?: string;
          visit_date?: string | null;
        };
        Relationships: [];
      };
      medications: {
        Row: {
          brand_name: string;
          created_at: string;
          document_id: string | null;
          dosage: string | null;
          drug_class: string | null;
          duration_days: number | null;
          end_date: string | null;
          frequency_text: string | null;
          generic_name: string;
          id: string;
          instructions_plain_bn: string | null;
          instructions_plain_en: string | null;
          is_antibiotic: boolean;
          prescriber_clinic: string | null;
          start_date: string;
          status: string;
          user_id: string;
        };
        Insert: {
          brand_name: string;
          created_at?: string;
          document_id?: string | null;
          dosage?: string | null;
          drug_class?: string | null;
          duration_days?: number | null;
          end_date?: string | null;
          frequency_text?: string | null;
          generic_name: string;
          id?: string;
          instructions_plain_bn?: string | null;
          instructions_plain_en?: string | null;
          is_antibiotic?: boolean;
          prescriber_clinic?: string | null;
          start_date?: string;
          status?: string;
          user_id: string;
        };
        Update: {
          brand_name?: string;
          created_at?: string;
          document_id?: string | null;
          dosage?: string | null;
          drug_class?: string | null;
          duration_days?: number | null;
          end_date?: string | null;
          frequency_text?: string | null;
          generic_name?: string;
          id?: string;
          instructions_plain_bn?: string | null;
          instructions_plain_en?: string | null;
          is_antibiotic?: boolean;
          prescriber_clinic?: string | null;
          start_date?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'medications_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'medical_documents';
            referencedColumns: ['id'];
          },
        ];
      };
      patients: {
        Row: {
          blood_group: string | null;
          created_at: string;
          date_of_birth: string | null;
          emergency_contact: string | null;
          full_name: string;
          id: string;
          phone: string | null;
          preferred_language: string;
          sex: string | null;
          updated_at: string;
        };
        Insert: {
          blood_group?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          emergency_contact?: string | null;
          full_name?: string;
          id: string;
          phone?: string | null;
          preferred_language?: string;
          sex?: string | null;
          updated_at?: string;
        };
        Update: {
          blood_group?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          emergency_contact?: string | null;
          full_name?: string;
          id?: string;
          phone?: string | null;
          preferred_language?: string;
          sex?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      share_tokens: {
        Row: {
          access_count: number;
          created_at: string;
          expires_at: string;
          id: string;
          include_images: boolean;
          label: string;
          last_accessed_at: string | null;
          revoked_at: string | null;
          token_hash: string;
          user_id: string;
        };
        Insert: {
          access_count?: number;
          created_at?: string;
          expires_at: string;
          id?: string;
          include_images?: boolean;
          label?: string;
          last_accessed_at?: string | null;
          revoked_at?: string | null;
          token_hash: string;
          user_id: string;
        };
        Update: {
          access_count?: number;
          created_at?: string;
          expires_at?: string;
          id?: string;
          include_images?: boolean;
          label?: string;
          last_accessed_at?: string | null;
          revoked_at?: string | null;
          token_hash?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      resolve_share_token: {
        Args: { p_token_hash: string };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
