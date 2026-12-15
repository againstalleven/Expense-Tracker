import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: 500,
    borderRadius: 'var(--radius-md)',
    transition: 'all 0.15s ease',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    width: fullWidth ? '100%' : undefined,
    whiteSpace: 'nowrap',
    border: '1.5px solid transparent',
  };

  const sizes: Record<string, React.CSSProperties> = {
    sm: { padding: '6px 14px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '13px 28px', fontSize: '15px' },
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: 'var(--color-primary)',
      color: '#fff',
      borderColor: 'var(--color-primary)',
    },
    secondary: {
      background: 'var(--color-primary-light)',
      color: 'var(--color-primary-dark)',
      borderColor: 'var(--color-primary-light)',
    },
    danger: {
      background: 'var(--color-danger)',
      color: '#fff',
      borderColor: 'var(--color-danger)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--color-text-muted)',
      borderColor: 'var(--color-border)',
    },
  };

  return (
    <button
      disabled={disabled || loading}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      {...props}
    >
      {loading ? (
        <>
          <span style={spinnerStyle} />
          {children}
        </>
      ) : children}
    </button>
  );
}

const spinnerStyle: React.CSSProperties = {
  width: 14,
  height: 14,
  border: '2px solid currentColor',
  borderTopColor: 'transparent',
  borderRadius: '50%',
  animation: 'spin 0.7s linear infinite',
  display: 'inline-block',
  flexShrink: 0,
};
