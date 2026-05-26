export class FindUserByCredentialsQuery {
  constructor(
    public readonly login: string,
    public readonly password: string,
  ) {}
}
