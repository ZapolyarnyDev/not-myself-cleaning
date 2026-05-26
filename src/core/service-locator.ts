export class ServiceLocator {
  private readonly services = new Map<string, unknown>();

  register<TService>(key: string, service: TService) {
    this.services.set(key, service);
    return this;
  }

  get<TService>(key: string): TService {
    const service = this.services.get(key);

    if (!service) {
      throw new Error(`Service is not registered: ${key}`);
    }

    return service as TService;
  }
}
