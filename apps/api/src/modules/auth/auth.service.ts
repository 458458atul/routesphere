import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { generateToken } from '../../utils/jwt';

export class AuthService {
  constructor(private pool: Pool) {}

  async register(data: any) {
    const { email, password, firstName, lastName, role } = data;
    const passwordHash = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, email, first_name, last_name, role
    `;
    const values = [email, passwordHash, firstName, lastName, role || 'customer'];
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async login(email: string, pass: string) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email]);
    
    const user = result.rows[0];
    if (!user) throw new Error('Invalid credentials');

    const isMatch = await bcrypt.compare(pass, user.password_hash);
    if (!isMatch) throw new Error('Invalid credentials');

    const token = generateToken(user.id, user.role);
    
    // Remove sensitive data
    delete user.password_hash;
    
    return { user, token };
  }
}