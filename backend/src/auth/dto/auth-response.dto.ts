export class AuthResponseDto {
  token: string;
  user: {
    id: string;
    openid: string;
    nickname?: string;
    avatarUrl?: string;
    createdAt: Date;
  };
}

export class TokenPayload {
  sub: string; // user id
  openid: string;
  iat?: number;
  exp?: number;
}
