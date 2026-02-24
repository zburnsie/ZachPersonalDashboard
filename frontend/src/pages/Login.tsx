import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

export function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await client.post<{ token: string }>('/auth/login', { password });
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch {
      setError('Invalid password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#0a0a0a', color: '#e5e7eb'
    }}>
      <form onSubmit={handleSubmit} style={{ width: 320 }}>
        <h1 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Personal Dashboard</h1>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: '100%', padding: '0.75rem', borderRadius: 6,
            border: '1px solid #333', background: '#111', color: '#e5e7eb',
            fontSize: '1rem', boxSizing: 'border-box'
          }}
        />
        {error && <p style={{ color: '#f87171', marginTop: '0.5rem', fontSize: '0.875rem' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '0.75rem', marginTop: '1rem',
            background: '#1e3a5f', color: '#60a5fa', border: 'none',
            borderRadius: 6, cursor: 'pointer', fontSize: '1rem'
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
