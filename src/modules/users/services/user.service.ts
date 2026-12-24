import { pool } from "../../../libs/pg.ts";
import type { User } from "../../../types/user.type.ts";

export const findUserByEmail = async (email: string) => {
  const query = "SELECT * FROM USERS WHERE email=$1";
  const values = [email];
  const result = await pool.query<User>(query, values);
  return result.rows[0];
};

export const findUserByIdentifier = async (identifier: string) => {
  const query = `
      SELECT * 
      FROM users
      WHERE email = $1 OR username = $1 OR id = $1
      LIMIT 1
    `;
  const values = [identifier];
  const result = await pool.query<User>(query, values);
  return result.rows[0];
};

export const createNewUser = async (
  name: string,
  password: string,
  email: string,
  username: string,
) => {
  const query =
    "INSERT INTO users (name,username,email,password_hash) VALUES ($1,$2,$3,$4) RETURNING *";
  const values = [name, username, email, password];
  const result = await pool.query<User>(query, values);
  return result.rows[0];
};

export const updateEmailVerifyByUserId = async (user_id: string) => {
  const query = `
    UPDATE users 
    SET email_verified_at = CURRENT_TIMESTAMP 
    WHERE id = $1 
    AND email_verified_at IS NULL 
    RETURNING *
    `;
  const values = [user_id];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const updatePassword = async (newPassword: string, user_id: string) => {
  const query = `
    UPDATE users 
    SET password_hash = $1 
    WHERE id = $2
    RETURNING *
    `;
  const values = [newPassword, user_id];
  const result = await pool.query<User>(query, values);
  return result.rows[0];
};
