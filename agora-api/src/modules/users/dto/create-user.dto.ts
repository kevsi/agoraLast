export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  role?: string;
  location?: string;
}
