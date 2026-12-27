const MIN_JWT_SECRET_LENGTH = 32;

export const BCRYPT_ROUNDS = 12;
export const TOKEN_EXPIRES_IN = "1h" as const;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error("JWT_SECRET must be set in api/.env to a secret of at least 32 characters.");
  }

  return secret;
}
