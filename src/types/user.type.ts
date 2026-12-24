export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  password_hash: string;
  email_verified_at?: Date;
  created_at: Date;
  updated_at: Date | undefined;
}

export interface EmailVerificationToken {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Date;
}

export interface PasswordResetToken {
  id: string;
  user_id: string;
  code_hash: string;
  expires_at: Date;
  created_at: Date;
}
