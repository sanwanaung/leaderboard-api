import type { User } from "../../../types/user.type.ts";

export function exclude<T extends keyof User>(
  user: User,
  keys: T[],
): Omit<User, T> {
  const copyUser = { ...user };
  for (const k of keys) {
    delete copyUser[k];
  }
  return copyUser;
}
