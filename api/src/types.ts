export type JwtPayload = {
  id: string;
  email: string;
  exp: number;
};

export type AppBindings = {
  Variables: {
    jwtPayload: JwtPayload;
  };
};