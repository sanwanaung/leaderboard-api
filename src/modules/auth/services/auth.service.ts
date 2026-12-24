import { pool } from "../../../libs/pg.ts";
import type {
  EmailVerificationToken,
  PasswordResetToken,
} from "../../../types/user.type.ts";

export const createEmailVerificationToken = async (
  token_hash: string,
  user_id: string,
  expires_at: Date,
) => {
  const query = `
    INSERT INTO email_verification_tokens
      (token_hash, user_id, expires_at)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id)
    DO UPDATE SET
      token_hash = EXCLUDED.token_hash,
      expires_at = EXCLUDED.expires_at,
      created_at = CURRENT_TIMESTAMP
    RETURNING user_id;
  `;
  const values = [token_hash, user_id, expires_at];
  const result = await pool.query<EmailVerificationToken>(query, values);
  return result.rows[0];
};

export const findValidEmailVerificationToken = async (token: string) => {
  const query = `SELECT user_id 
    FROM email_verification_tokens 
    WHERE token_hash = $1 
    AND expires_at > CURRENT_TIMESTAMP 
    FOR UPDATE`;

  const values = [token];
  const result = await pool.query<Pick<EmailVerificationToken, "user_id">>(
    query,
    values,
  );
  return result.rows[0];
};

export const deleteEmailVerificationToken = async (user_id: string) => {
  const query = `
  DELETE FROM email_verification_tokens 
  WHERE user_id = $1 
  RETURNING *`;

  const values = [user_id];
  const result = await pool.query<EmailVerificationToken>(query, values);
  return result.rows[0];
};

/* ----------- Forgot password --------------- */
export const createForgotPasswordToken = async (
  code_hash: string,
  user_id: string,
  expires_at: Date,
) => {
  const query = `
    INSERT INTO password_reset_tokens
      (code_hash, user_id, expires_at)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id)
    DO UPDATE SET
      code_hash = EXCLUDED.code_hash,
      expires_at = EXCLUDED.expires_at,
      created_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const values = [code_hash, user_id, expires_at];
  const result = await pool.query<PasswordResetToken>(query, values);
  return result.rows[0];
};

export const deleteForgetPasswordToken = async (user_id: string) => {
  const query = `
  DELETE FROM password_reset_tokens 
  WHERE user_id = $1 
  RETURNING *`;
  const values = [user_id];
  const result = await pool.query<PasswordResetToken>(query, values);
  return result.rows[0];
};

export const findValidForgotPasswordToken = async (token: string) => {
  const query = `SELECT user_id 
    FROM password_reset_tokens 
    WHERE code_hash = $1 
    AND expires_at > CURRENT_TIMESTAMP 
    FOR UPDATE`;

  const values = [token];
  const result = await pool.query<Pick<PasswordResetToken, "user_id">>(
    query,
    values,
  );
  return result.rows[0];
};
