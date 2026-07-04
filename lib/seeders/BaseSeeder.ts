export abstract class BaseSeeder<T> {
  abstract seed(): T[];
}
