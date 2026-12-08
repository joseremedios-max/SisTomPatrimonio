import type { SelectHTMLAttributes } from 'react';
export function Select({ children, className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={className ? `select ${className}` : 'select'} {...props}>{children}</select>;
}
